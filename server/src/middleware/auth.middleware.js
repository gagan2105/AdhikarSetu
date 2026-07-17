const jwt = require('jsonwebtoken');
const env = require('../config/env');
const User = require('../models/User');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');

/**
 * Common helper to verify token and fetch user
 */
const verifyToken = async (req) => {
  const authHeader = req.header('Authorization');
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return null;
  }

  const token = authHeader.replace('Bearer ', '');
  try {
    const decoded = jwt.verify(token, env.JWT_ACCESS_SECRET);
    
    let user = null;
    if (decoded.id) {
      user = await User.findById(decoded.id);
    } else if (decoded.guestId) {
      user = await User.findOne({ guestId: decoded.guestId, isGuest: true });
    }

    return user;
  } catch (error) {
    return null;
  }
};

/**
 * Requires either a logged-in user or a guest session
 */
const requireAuthOrGuest = asyncHandler(async (req, res, next) => {
  const user = await verifyToken(req);
  if (!user) {
    throw new ApiError(401, 'Please authenticate or start a guest session');
  }

  req.user = user;
  next();
});

/**
 * Requires a fully registered user (cannot be a guest)
 */
const requireUser = asyncHandler(async (req, res, next) => {
  const user = await verifyToken(req);
  if (!user) {
    throw new ApiError(401, 'Authentication required');
  }
  if (user.isGuest) {
    throw new ApiError(403, 'Action requires a registered account');
  }

  req.user = user;
  next();
});

/**
 * Optional authentication: decodes user if present, but does not block if not
 */
const optionalAuth = asyncHandler(async (req, res, next) => {
  const user = await verifyToken(req);
  if (user) {
    req.user = user;
  }
  next();
});

module.exports = {
  requireAuthOrGuest,
  requireUser,
  optionalAuth
};
