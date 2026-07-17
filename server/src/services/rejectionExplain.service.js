const { callClaude } = require('./claudeService');

/**
 * Analyze a rejection notice to provide a plain explanation, next steps, and appeal letter.
 *
 * @param {string} originalText
 * @returns {Promise<object>} Explanation details and appeal draft
 */
async function explainRejection(originalText) {
  const systemPrompt = `You explain confusing Indian government rejection notices/letters to citizens in simple, plain language, and draft a polite, formal appeal or grievance letter.
Determine which government welfare scheme this rejection likely relates to and return its name or ID as "scheme_guess".

Respond with ONLY a valid JSON object. Do not include markdown code fences, prose, or extra characters.
The JSON object must contain exactly these keys:
{
  "plain_reason": "2-3 simple sentences explaining why this was likely rejected, in everyday language. Avoid jargon.",
  "next_step": "1-2 sentences on the concrete next action to take.",
  "appeal_letter": "A complete, polite, formal appeal/grievance letter draft, under 200 words, with placeholders like [Your Name] and [Date] where personal details are needed.",
  "scheme_guess": "The name or ID of the welfare scheme (e.g. PM-KISAN, Ayushman Bharat, Post-Matric Scholarship, etc.) that this notice relates to, or null if not inferable."
}`;

  const userPrompt = `REJECTION NOTICE TEXT:
"${originalText}"`;

  return await callClaude({
    systemPrompt,
    userPrompt,
    route: '/api/rejections/explain',
    jsonMode: true
  });
}

module.exports = {
  explainRejection
};
