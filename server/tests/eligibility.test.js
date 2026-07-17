const request = require('supertest');
const mongoose = require('mongoose');
const app = require('../src/app');
const Scheme = require('../src/models/Scheme');
const User = require('../src/models/User');
const seedData = require('../src/data/seedSchemes.json');
const connectDB = require('../src/config/db');

process.env.NODE_ENV = 'test';

let guestToken = '';
let guestId = '';

beforeAll(async () => {
  await connectDB();
  // Ensure schemes are seeded for matching logic to query
  for (const scheme of seedData) {
    await Scheme.findOneAndUpdate(
      { schemeId: scheme.schemeId },
      scheme,
      { upsert: true, new: true }
    );
  }

  // Create a guest user for authorized query testing
  const res = await request(app).post('/api/auth/guest').send();
  guestToken = res.body.data.guestToken;
  guestId = res.body.data.guestId;
});

afterAll(async () => {
  await User.deleteMany({ guestId });
  await mongoose.connection.close();
});

describe('Eligibility AI API Endpoint Tests', () => {
  
  test('POST /api/eligibility/extract - Should extract facts successfully', async () => {
    const res = await request(app)
      .post('/api/eligibility/extract')
      .send({
        rawInputText: 'Main Bihar ka rehne wala kisan hoon, 2 acre zameen hai',
        inputLanguage: 'hi-IN'
      });

    expect(res.statusCode).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data).toHaveProperty('extractedFacts');
    expect(res.body.data.extractedFacts.state).toBe('Bihar');
    expect(res.body.data.extractedFacts.occupation).toBe('Farmer');
  });

  test('POST /api/eligibility/match - Should match schemes successfully', async () => {
    const res = await request(app)
      .post('/api/eligibility/match')
      .send({
        extractedFacts: {
          state: 'Bihar',
          occupation: 'Farmer',
          land_holding_acres: 2,
          annual_income_inr: 80000
        }
      });

    expect(res.statusCode).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data).toHaveProperty('matchedSchemes');
    expect(res.body.data.matchedSchemes.length).toBeGreaterThan(0);
  });

  test('POST /api/eligibility/query - Should extract, match, and save query for guest', async () => {
    const res = await request(app)
      .post('/api/eligibility/query')
      .set('Authorization', `Bearer ${guestToken}`)
      .send({
        rawInputText: 'Main Bihar ka chhota kisan hoon, 2 acre zameen hai aur 80,000 kamata hoon.',
        inputLanguage: 'hi-IN'
      });

    expect(res.statusCode).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.guestId).toBe(guestId);
    expect(res.body.data.extractedFacts.state).toBe('Bihar');
    expect(res.body.data.matchedSchemes.length).toBeGreaterThan(0);
  });

  test('GET /api/eligibility/history - Should fetch guest history successfully', async () => {
    const res = await request(app)
      .get('/api/eligibility/history')
      .set('Authorization', `Bearer ${guestToken}`);

    expect(res.statusCode).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.length).toBeGreaterThan(0);
    expect(res.body.data[0].guestId).toBe(guestId);
  });
});
