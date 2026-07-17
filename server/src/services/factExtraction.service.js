const { callClaude } = require('./claudeService');

/**
 * Extract structured facts from a citizen's natural language description.
 *
 * @param {string} rawInputText
 * @param {string} inputLanguage
 * @returns {Promise<object>} Extracted facts object
 */
async function extractFacts(rawInputText, inputLanguage) {
  const systemPrompt = `You extract structured facts from a citizen's free-form description of their life situation, for matching against Indian government welfare schemes.
Your extraction must be normalized. Use the reference structures provided in brackets:
- state: (Full name of Indian state/UT, e.g. "Bihar", "Andhra Pradesh", "Uttar Pradesh", "Maharashtra")
- occupation: (e.g. "Farmer", "Gig worker", "Student", "Street vendor", "Daily wage labourer", "Unemployed", "Retired")
- age: (Number, or null if not mentioned)
- gender: (e.g. "Male", "Female", "Third Gender", or null)
- marital_status: (e.g. "Single", "Married", "Widow", "Divorced", or null)
- annual_income_inr: (Number, or null if not mentioned)
- land_holding_acres: (Number, or null if not mentioned)
- household_type: (e.g. "rural", "urban", or null)
- social_category: (GEN, EWS, OBC, SC, ST, MIN, or null)
- disability_percentage: (Number, or null if not mentioned)
- class_grade: (Number representing school class grade, or null)
- lpg_connection: (Boolean or null)
- epfo_covered: (Boolean or null)
- other_notes: (String containing brief relevant background)

Respond with ONLY a compact, valid JSON object containing these keys. Do not include markdown fences, prose, or formatting. All keys must be present. Set unmentioned fields to null.`;

  const userPrompt = `INPUT LANGUAGE: ${inputLanguage || 'Auto-detect'}
CITIZEN QUERY: "${rawInputText}"`;

  return await callClaude({
    systemPrompt,
    userPrompt,
    route: '/api/eligibility/extract',
    jsonMode: true
  });
}

module.exports = {
  extractFacts
};
