const rateLimit = require('express-rate-limit');
const ApiError = require('../utils/ApiError');

// Generic API Rate Limiter: 100 requests per 15 minutes
const apiRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // Limit each IP to 100 requests per window
  standardHeaders: true,
  legacyHeaders: false,
  handler: (req, res, next) => {
    next(new ApiError(429, 'Too many requests, please try again later.'));
  }
});

// Stricter Rate Limiter for LLM / AI routes: 10 requests per 1 minute
const llmRateLimiter = rateLimit({
  windowMs: 1 * 60 * 1000, // 1 minute
  max: 10, // Limit each IP to 10 requests per window
  standardHeaders: true,
  legacyHeaders: false,
  handler: (req, res, next) => {
    next(new ApiError(429, 'Too many AI request attempts. Please wait one minute before trying again.'));
  }
});

module.exports = {
  apiRateLimiter,
  llmRateLimiter
};
