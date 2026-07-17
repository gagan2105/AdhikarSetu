const crypto = require('crypto');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const env = require('../config/env');
const User = require('../models/User');
const ApiError = require('../utils/ApiError');
const ApiResponse = require('../utils/ApiResponse');
const asyncHandler = require('../utils/asyncHandler');

// JWT generation helpers
const generateAccessToken = (user) => {
  const payload = user.isGuest
    ? { guestId: user.guestId, isGuest: true, role: user.role }
    : { id: user._id, role: user.role };
  return jwt.sign(payload, env.JWT_ACCESS_SECRET, { expiresIn: env.JWT_ACCESS_EXPIRY });
};

const generateRefreshToken = (user) => {
  return jwt.sign({ id: user._id }, env.JWT_REFRESH_SECRET, { expiresIn: env.JWT_REFRESH_EXPIRY });
};

const register = asyncHandler(async (req, res) => {
  const { name, phone, email, password } = req.body;

  // Check if user already exists
  if (phone) {
    const existingUser = await User.findOne({ phone });
    if (existingUser) {
      throw new ApiError(409, 'User with this phone number already exists');
    }
  }
  if (email) {
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      throw new ApiError(409, 'User with this email already exists');
    }
  }

  // Hash password
  const salt = await bcrypt.genSalt(10);
  const passwordHash = await bcrypt.hash(password, salt);

  // Create new citizen
  const user = await User.create({
    name,
    phone,
    email,
    passwordHash,
    role: 'citizen',
    isGuest: false
  });

  const accessToken = generateAccessToken(user);
  const refreshToken = generateRefreshToken(user);

  // Store refresh token in secure cookie
  res.cookie('refreshToken', refreshToken, {
    httpOnly: true,
    secure: env.NODE_ENV === 'production',
    sameSite: 'strict',
    maxAge: 7 * 24 * 60 * 60 * 1000 // 7 days
  });

  res.status(201).json(
    new ApiResponse(201, {
      user: {
        id: user._id,
        name: user.name,
        phone: user.phone,
        email: user.email,
        role: user.role,
        preferredLanguage: user.preferredLanguage,
        isGuest: user.isGuest
      },
      accessToken,
      refreshToken
    }, 'User registered successfully')
  );
});

const login = asyncHandler(async (req, res) => {
  const { phone, email, password } = req.body;

  // Find user by phone or email
  let user;
  if (phone) {
    user = await User.findOne({ phone, isGuest: false });
  } else if (email) {
    user = await User.findOne({ email, isGuest: false });
  }

  if (!user) {
    throw new ApiError(401, 'Invalid credentials');
  }

  // Compare password
  const isMatch = await bcrypt.compare(password, user.passwordHash);
  if (!isMatch) {
    throw new ApiError(401, 'Invalid credentials');
  }

  const accessToken = generateAccessToken(user);
  const refreshToken = generateRefreshToken(user);

  // Store refresh token in secure cookie
  res.cookie('refreshToken', refreshToken, {
    httpOnly: true,
    secure: env.NODE_ENV === 'production',
    sameSite: 'strict',
    maxAge: 7 * 24 * 60 * 60 * 1000 // 7 days
  });

  res.status(200).json(
    new ApiResponse(200, {
      user: {
        id: user._id,
        name: user.name,
        phone: user.phone,
        email: user.email,
        role: user.role,
        preferredLanguage: user.preferredLanguage,
        isGuest: user.isGuest
      },
      accessToken,
      refreshToken
    }, 'Logged in successfully')
  );
});

const createGuestSession = asyncHandler(async (req, res) => {
  const guestId = crypto.randomUUID();

  // Create database record for the guest user
  const guestUser = await User.create({
    name: 'Guest Citizen',
    isGuest: true,
    guestId,
    role: 'citizen',
    preferredLanguage: 'hi-IN'
  });

  const guestToken = generateAccessToken(guestUser);

  res.status(200).json(
    new ApiResponse(200, {
      guestToken,
      guestId,
      user: {
        id: guestUser._id,
        name: guestUser.name,
        role: guestUser.role,
        preferredLanguage: guestUser.preferredLanguage,
        isGuest: guestUser.isGuest,
        guestId: guestUser.guestId
      }
    }, 'Guest session created successfully')
  );
});

const refresh = asyncHandler(async (req, res) => {
  // Manual cookie parsing to extract refreshToken from Cookie header
  let token = req.body.refreshToken;
  
  if (!token && req.headers.cookie) {
    const cookies = req.headers.cookie.split(';');
    const refreshCookie = cookies.find(c => c.trim().startsWith('refreshToken='));
    if (refreshCookie) {
      token = refreshCookie.split('=')[1].trim();
    }
  }

  if (!token) {
    throw new ApiError(401, 'Refresh token is required');
  }

  try {
    const decoded = jwt.verify(token, env.JWT_REFRESH_SECRET);
    const user = await User.findById(decoded.id);

    if (!user) {
      throw new ApiError(401, 'Invalid refresh token');
    }

    const accessToken = generateAccessToken(user);
    const newRefreshToken = generateRefreshToken(user);

    // Update cookie
    res.cookie('refreshToken', newRefreshToken, {
      httpOnly: true,
      secure: env.NODE_ENV === 'production',
      sameSite: 'strict',
      maxAge: 7 * 24 * 60 * 60 * 1000 // 7 days
    });

    res.status(200).json(
      new ApiResponse(200, {
        accessToken,
        refreshToken: newRefreshToken
      }, 'Token refreshed successfully')
    );
  } catch (error) {
    throw new ApiError(401, 'Invalid or expired refresh token');
  }
});

module.exports = {
  register,
  login,
  createGuestSession,
  refresh
};
