const Scheme = require('../models/Scheme');
const { callClaude } = require('./claudeService');
const ApiError = require('../utils/ApiError');

/**
 * Generate a personalized application draft cover note.
 *
 * @param {object} extractedFacts
 * @param {string} schemeId
 * @returns {Promise<string>} Application draft text
 */
async function generateApplicationDraft(extractedFacts, schemeId) {
  const scheme = await Scheme.findOne({ schemeId });
  if (!scheme) {
    throw new ApiError(404, `Scheme with ID ${schemeId} not found`);
  }

  const systemPrompt = `You draft a plain-language, ready-to-submit government scheme application cover note for an Indian citizen, based on the scheme and the facts they've provided.
Keep it under 180 words, in the first person (I), using simple sentences.
At the end of the letter, list the specific documents the applicant needs to attach.
Respond with ONLY the plain-text letter, no markdown formatting (no headers, bold tags, or bullets), and no greeting/outro text from you.`;

  const userPrompt = `SCHEME NAME: ${scheme.name}
SCHEME CATEGORY: ${scheme.category}
BENEFIT DETAILS: ${scheme.benefitAmount}
APPLICATION MODE: ${scheme.applicationMode}
DOCUMENTS REQUIRED: ${scheme.documentsRequired.join(', ')}

CITIZEN FACTS:
${JSON.stringify(extractedFacts, null, 2)}`;

  return await callClaude({
    systemPrompt,
    userPrompt,
    route: '/api/applications/draft',
    jsonMode: false
  });
}

module.exports = {
  generateApplicationDraft
};
