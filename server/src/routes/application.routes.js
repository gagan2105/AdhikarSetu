const express = require('express');
const router = express.Router();
const applicationController = require('../controllers/application.controller');
const { requireAuthOrGuest } = require('../middleware/auth.middleware');
const { llmRateLimiter } = require('../middleware/rateLimit.middleware');

// All application routes require authentication (registered or guest session)
router.use(requireAuthOrGuest);

router.post('/draft', llmRateLimiter, applicationController.draftApplication);
router.get('/:id', applicationController.getApplicationById);
router.patch('/:id', applicationController.updateApplication);

module.exports = router;
