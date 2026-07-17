const request = require('supertest');
const mongoose = require('mongoose');
const app = require('../src/app');
const User = require('../src/models/User');
const connectDB = require('../src/config/db');

// Set NODE_ENV to test to prevent console pollution
process.env.NODE_ENV = 'test';

beforeAll(async () => {
  await connectDB();
  // Clear any existing test users
  await User.deleteMany({ phone: { $in: ['9999999999', '8888888888'] } });
});

afterAll(async () => {
  // Cleanup
  await User.deleteMany({ phone: { $in: ['9999999999', '8888888888'] } });
  await mongoose.connection.close();
});

describe('Authentication API Endpoint Tests', () => {
  let createdUserAccessToken = '';
  let createdUserRefreshToken = '';
  let guestToken = '';
  let guestId = '';

  test('POST /api/auth/register - Should register a new user successfully', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send({
        name: 'Test Citizen',
        phone: '9999999999',
        password: 'password123'
      });

    expect(res.statusCode).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.data).toHaveProperty('accessToken');
    expect(res.body.data.user.phone).toBe('9999999999');
    
    createdUserAccessToken = res.body.data.accessToken;
    createdUserRefreshToken = res.body.data.refreshToken;
  });

  test('POST /api/auth/register - Should fail if phone number already registered', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send({
        name: 'Another User',
        phone: '9999999999',
        password: 'password123'
      });

    expect(res.statusCode).toBe(409);
    expect(res.body.success).toBe(false);
  });

  test('POST /api/auth/login - Should log in successfully with registered phone', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({
        phone: '9999999999',
        password: 'password123'
      });

    expect(res.statusCode).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.user.name).toBe('Test Citizen');
  });

  test('POST /api/auth/guest - Should create guest session successfully', async () => {
    const res = await request(app)
      .post('/api/auth/guest')
      .send();

    expect(res.statusCode).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data).toHaveProperty('guestToken');
    expect(res.body.data).toHaveProperty('guestId');

    guestToken = res.body.data.guestToken;
    guestId = res.body.data.guestId;
  });

  test('POST /api/auth/refresh - Should refresh tokens successfully', async () => {
    const res = await request(app)
      .post('/api/auth/refresh')
      .send({
        refreshToken: createdUserRefreshToken
      });

    expect(res.statusCode).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data).toHaveProperty('accessToken');
  });
});
