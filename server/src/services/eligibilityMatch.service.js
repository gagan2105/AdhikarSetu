const Scheme = require('../models/Scheme');
const { callClaude } = require('./claudeService');

/**
 * Match extracted citizen facts against all active schemes using LLM reasoning.
 *
 * @param {object} extractedFacts
 * @returns {Promise<Array>} List of matched schemes with scores and explanations
 */
async function matchEligibility(extractedFacts) {
  // Fetch all active schemes from the database
  const activeSchemes = await Scheme.find({ isActive: true });

  if (!activeSchemes || activeSchemes.length === 0) {
    return [];
  }

  // Format the schemes into a compact representation to save token costs
  const schemesText = activeSchemes
    .map(s => {
      const rules = s.eligibilityRules;
      return `ID: ${s.schemeId} | Name: ${s.name} | Category: ${s.category}
Level: ${s.level} | State: ${s.state} | Target Group: ${s.targetGroup}
Rules:
- Min Age: ${rules.minAge !== null ? rules.minAge : 'Any'}
- Max Age: ${rules.maxAge !== null ? rules.maxAge : 'Any'}
- Gender: ${rules.gender}
- Social Categories Allowed: ${rules.socialCategory.join(', ')}
- Occupations Allowed: ${rules.occupation.join(', ')}
- Max Annual Income (INR): ${rules.maxAnnualIncomeINR !== null ? rules.maxAnnualIncomeINR : 'None'}
- Max Land Holding (hectares): ${rules.landHoldingMaxHectare !== null ? rules.landHoldingMaxHectare : 'None'}
- Exclusions: ${rules.exclusions.join('; ') || 'None'}
Benefits: Type: ${s.benefitType} | Amount: ${s.benefitAmount}
Documents Needed: ${s.documentsRequired.join(', ')}
---`;
    })
    .join('\n');

  const systemPrompt = `You are a professional eligibility reasoning engine for Indian government welfare schemes.
Compare the citizen's extracted facts against the eligibility rules of each scheme in the provided list.
Do not rely on simple keyword matches; reason logically about overlapping and conditional criteria (e.g. if the user is a BPL widow, check widow pension and old-age pension rules; if they are a student, check scholarship age, category, class boundaries).

Return a JSON array containing at most 6 matching schemes where the citizen is highly or moderately likely to qualify. Sort by confidence (High first, then Medium, then Low).
Each item in the array MUST follow this exact format:
{
  "schemeId": "CS001",
  "confidence": "High" | "Medium" | "Low",
  "why": "A single plain-language sentence in English explaining why the citizen qualifies based on their facts and the rules."
}

Do not include markdown code fences, comments, or extra text. Output ONLY the JSON array.`;

  const userPrompt = `CITIZEN FACTS:
${JSON.stringify(extractedFacts, null, 2)}

AVAILABLE SCHEMES:
${schemesText}`;

  return await callClaude({
    systemPrompt,
    userPrompt,
    route: '/api/eligibility/match',
    jsonMode: true
  });
}

module.exports = {
  matchEligibility
};
