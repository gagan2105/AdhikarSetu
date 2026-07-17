const { z } = require('zod');

const explainSchema = z.object({
  originalText: z.string().optional()
});

module.exports = {
  explainSchema
};
