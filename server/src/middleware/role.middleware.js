const ApiError = require('../utils/ApiError');

/**
 * Restrict access to specific roles.
 * Must be used after auth middleware (req.user must exist).
 *
 * @param {...string} roles
 */
const requireRole = (...roles) => {
  return (req, res, next) => {
    if (!req.user) {
      return next(new ApiError(401, 'Authentication required'));
    }

    if (!roles.includes(req.user.role)) {
      return next(new ApiError(403, `Access denied. Requires role: ${roles.join(' or ')}`));
    }

    next();
  };
};

module.exports = {
  requireRole
};
