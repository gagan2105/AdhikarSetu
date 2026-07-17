const ApiError = require('../utils/ApiError');
const pino = require('pino');
const env = require('../config/env');

const logger = pino({
  transport: env.NODE_ENV === 'development' ? { target: 'pino-pretty' } : undefined
});

const errorHandler = (err, req, res, next) => {
  let error = err;

  // If not a custom ApiError instance, convert it to one
  if (!(error instanceof ApiError)) {
    const statusCode = error.statusCode || error.status || 500;
    const message = error.message || 'Internal Server Error';
    error = new ApiError(statusCode, message, err.errors || [], err.stack);
  }

  // Log error details
  logger.error({
    message: error.message,
    statusCode: error.statusCode,
    path: req.path,
    method: req.method,
    stack: env.NODE_ENV === 'development' ? error.stack : undefined
  });

  const response = {
    success: false,
    message: error.message,
    ...(error.errors && error.errors.length ? { errors: error.errors } : {})
  };

  res.status(error.statusCode).json(response);
};

module.exports = errorHandler;
