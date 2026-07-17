const fs = require('fs');
const path = require('path');

const csvFilePath = path.join(__dirname, '../../schemes_dataset.csv');
const jsonFilePath = path.join(__dirname, '../src/data/seedSchemes.json');

function parseCSV(text) {
  const lines = [];
  let row = [""];
  let inQuotes = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    const next = text[i+1];
    if (c === '"') {
      if (inQuotes && next === '"') {
        row[row.length - 1] += '"';
        i++;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (c === ',' && !inQuotes) {
      row.push('');
    } else if ((c === '\r' || c === '\n') && !inQuotes) {
      if (c === '\r' && next === '\n') { i++; }
      lines.push(row);
      row = [''];
    } else {
      row[row.length - 1] += c;
    }
  }
  if (row.length > 1 || row[0] !== '') {
    lines.push(row);
  }
  return lines;
}

try {
  const csvContent = fs.readFileSync(csvFilePath, 'utf8');
  const parsedRows = parseCSV(csvContent);
  
  const headers = parsedRows[0];
  const schemes = [];

  for (let i = 1; i < parsedRows.length; i++) {
    const row = parsedRows[i];
    if (row.length < 2) continue; // Skip empty rows

    const schemeId = row[0].trim();
    if (!schemeId) continue;

    const rawMinAge = row[7].trim();
    const rawMaxAge = row[8].trim();
    const minAge = (rawMinAge && rawMinAge.toLowerCase() !== 'any' && rawMinAge.toLowerCase() !== '') ? parseInt(rawMinAge, 10) : null;
    const maxAge = (rawMaxAge && rawMaxAge.toLowerCase() !== 'any' && rawMaxAge.toLowerCase() !== '') ? parseInt(rawMaxAge, 10) : null;

    const gender = row[9].trim() || 'Any';
    const socialCategory = row[10].split(',').map(s => s.trim()).filter(Boolean);
    const occupation = row[11].split(',').map(s => s.trim()).filter(Boolean);

    // Parse income cap
    let maxAnnualIncomeINR = null;
    const incomeStr = row[12].toLowerCase();
    if (incomeStr.includes('2,50,000') || incomeStr.includes('2.5 lakh')) {
      maxAnnualIncomeINR = 250000;
    } else if (incomeStr.includes('3,50,000') || incomeStr.includes('3.5 lakh')) {
      maxAnnualIncomeINR = 350000;
    } else if (incomeStr.includes('15,000/month') || incomeStr.includes('1,80,000')) {
      maxAnnualIncomeINR = 180000;
    } else if (incomeStr.includes('3 lakh') || incomeStr.includes('9 lakh') || incomeStr.includes('9-9')) {
      maxAnnualIncomeINR = 900000;
    } else if (incomeStr.includes('1,50,000') || incomeStr.includes('1.5 lakh')) {
      maxAnnualIncomeINR = 150000;
    } else if (incomeStr.includes('1,00,000') || incomeStr.includes('1 lakh')) {
      maxAnnualIncomeINR = 100000;
    }

    // Parse land holding cap
    let landHoldingMaxHectare = null;
    const landStr = row[13].toLowerCase();
    if (landStr.includes('2 hectare') || landStr.includes('2.0') || landStr.includes('2-hectare')) {
      landHoldingMaxHectare = 2.0;
    }

    const exclusions = row[14].split(';').map(s => s.trim()).filter(Boolean);
    const documentsRequired = row[18].split(',').map(s => s.trim()).filter(Boolean);

    // Map properties to Scheme schema
    const scheme = {
      schemeId,
      name: row[1].trim(),
      level: row[2].trim(),
      state: row[3].trim() || 'All India',
      ministryDepartment: row[4].trim(),
      category: row[5].trim(),
      targetGroup: row[6].trim(),
      eligibilityRules: {
        minAge: isNaN(minAge) ? null : minAge,
        maxAge: isNaN(maxAge) ? null : maxAge,
        gender,
        socialCategory: socialCategory.length ? socialCategory : ['Any'],
        occupation: occupation.length ? occupation : ['Any'],
        maxAnnualIncomeINR,
        landHoldingMaxHectare,
        exclusions
      },
      benefitType: row[15].trim(),
      benefitAmount: row[16].trim(),
      applicationMode: row[17].trim(),
      documentsRequired,
      officialWebsite: row[19].trim(),
      lastVerified: new Date(),
      isActive: true
    };

    schemes.push(scheme);
  }

  // Ensure target folder exists
  const targetDir = path.dirname(jsonFilePath);
  if (!fs.existsSync(targetDir)) {
    fs.mkdirSync(targetDir, { recursive: true });
  }

  fs.writeFileSync(jsonFilePath, JSON.stringify(schemes, null, 2), 'utf8');
  console.log(`Successfully parsed ${schemes.length} schemes into seedSchemes.json`);
} catch (error) {
  console.error('Failed to parse CSV:', error);
  process.exit(1);
}
