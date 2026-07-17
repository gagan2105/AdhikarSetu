const express = require('express');
const router = express.Router();
const eligibilityController = require('../controllers/eligibility.controller');
const validate = require('../middleware/validate.middleware');
const { requireAuthOrGuest } = require('../middleware/auth.middleware');
const { llmRateLimiter } = require('../middleware/rateLimit.middleware');
const { extractSchema, matchSchema, querySchema } = require('../validators/eligibility.schema');

// Extract and Match are public but rate-limited strictly (since they run LLM calls)
router.post('/extract', llmRateLimiter, validate(extractSchema), eligibilityController.extract);
router.post('/match', llmRateLimiter, validate(matchSchema), eligibilityController.match);

// Combined query processing and history endpoints require user or guest session
router.post('/query', requireAuthOrGuest, llmRateLimiter, validate(querySchema), eligibilityController.processQuery);
router.get('/history', requireAuthOrGuest, eligibilityController.getHistory);

module.exports = router;
