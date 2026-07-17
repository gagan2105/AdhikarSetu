/**
 * Clean and extract JSON objects or arrays from string outputs.
 * Attempt direct parse, then fall back to extracting the first matching {...} or [...] block.
 *
 * @param {string} text
 * @returns {object|array}
 */
function extractJSON(text) {
  if (!text) {
    throw new Error('Input text is empty');
  }

  const cleaned = text.trim();

  // Try direct JSON parsing
  try {
    return JSON.parse(cleaned);
  } catch (e) {
    // Attempt to strip potential markdown code fences (e.g. ```json ... ```)
    const withoutFences = cleaned
      .replace(/```json/gi, '')
      .replace(/```/g, '')
      .trim();

    try {
      return JSON.parse(withoutFences);
    } catch (err) {
      // Regex search for first matching brace/bracket block
      const objMatch = withoutFences.match(/\{[\s\S]*\}/);
      const arrMatch = withoutFences.match(/\[[\s\S]*\]/);

      if (objMatch) {
        try {
          return JSON.parse(objMatch[0]);
        } catch (e2) {
          // Continue to array check or fail
        }
      }

      if (arrMatch) {
        try {
          return JSON.parse(arrMatch[0]);
        } catch (e3) {
          // Continue to fail
        }
      }

      throw new Error(`Failed to parse JSON content from text. Error: ${err.message}`);
    }
  }
}

module.exports = extractJSON;
