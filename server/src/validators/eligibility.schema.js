const { z } = require('zod');

const extractSchema = z.object({
  rawInputText: z.string().min(1, 'Input text description cannot be empty'),
  inputLanguage: z.string().default('hi-IN')
});

const matchSchema = z.object({
  extractedFacts: z.record(z.any())
});

const querySchema = z.object({
  rawInputText: z.string().min(1, 'Query text cannot be empty'),
  inputLanguage: z.string().default('hi-IN')
});

module.exports = {
  extractSchema,
  matchSchema,
  querySchema
};
