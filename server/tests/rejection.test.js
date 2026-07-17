const request = require('supertest');
const mongoose = require('mongoose');
const app = require('../src/app');
const User = require('../src/models/User');
const connectDB = require('../src/config/db');

process.env.NODE_ENV = 'test';

let guestToken = '';
let guestId = '';

beforeAll(async () => {
  await connectDB();
  // Create a guest user for testing authorized endpoints
  const res = await request(app).post('/api/auth/guest').send();
  guestToken = res.body.data.guestToken;
  guestId = res.body.data.guestId;
});

afterAll(async () => {
  await User.deleteMany({ guestId });
  await mongoose.connection.close();
});

describe('Rejection Notice AI API Endpoint Tests', () => {

  test('POST /api/rejections/explain - Should explain copy-pasted rejection text successfully', async () => {
    const res = await request(app)
      .post('/api/rejections/explain')
      .set('Authorization', `Bearer ${guestToken}`)
      .send({
        originalText: 'Applicant reference no. BR-PMK-2026-441209: Your application under PM-KISAN has been REJECTED at the Revenue Officer verification stage. Reason code: LR-04 (Land record not seeded / Aadhaar-Land linkage mismatch).'
      });

    expect(res.statusCode).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data).toHaveProperty('plainReason');
    expect(res.body.data).toHaveProperty('appealLetterDraft');
    expect(res.body.data.schemeGuess).toBe('PM-KISAN');
    expect(res.body.data.guestId).toBe(guestId);
  });

  test('GET /api/rejections/history - Should fetch guest rejection history successfully', async () => {
    const res = await request(app)
      .get('/api/rejections/history')
      .set('Authorization', `Bearer ${guestToken}`);

    expect(res.statusCode).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.length).toBeGreaterThan(0);
    expect(res.body.data[0].guestId).toBe(guestId);
  });
});
