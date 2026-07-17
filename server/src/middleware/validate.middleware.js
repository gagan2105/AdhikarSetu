const ApiError = require('../utils/ApiError');

/**
 * Validate request body against a Zod schema.
 *
 * @param {import('zod').ZodSchema} schema
 */
const validate = (schema) => (req, res, next) => {
  try {
    const parsed = schema.parse(req.body);
    req.body = parsed; // Assign validated & sanitized values to req.body
    next();
  } catch (error) {
    const errors = error.errors ? error.errors.map(err => `${err.path.join('.')}: ${err.message}`) : [error.message];
    next(new ApiError(400, 'Validation failed', errors));
  }
};

module.exports = validate;
