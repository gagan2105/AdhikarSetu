const { Anthropic } = require('@anthropic-ai/sdk');
const env = require('../config/env');
const AuditLog = require('../models/AuditLog');
const ApiError = require('../utils/ApiError');
const extractJSON = require('../utils/jsonExtract');
const pino = require('pino');

const logger = pino({
  transport: env.NODE_ENV === 'development' ? { target: 'pino-pretty' } : undefined
});

// Initialize Anthropic client (only if key is not a mock)
const isMockKey = env.ANTHROPIC_API_KEY.startsWith('mock_');
let anthropicClient = null;

if (!isMockKey) {
  anthropicClient = new Anthropic({
    apiKey: env.ANTHROPIC_API_KEY
  });
}

/**
 * Call Anthropic Claude API with retries and timeout.
 * Logs API usage metrics to the database asynchronously.
 *
 * @param {object} params
 * @param {string} params.systemPrompt
 * @param {string} params.userPrompt
 * @param {string} params.route
 * @param {boolean} [params.jsonMode=false]
 * @returns {Promise<string|object>}
 */
async function callClaude({ systemPrompt, userPrompt, route, jsonMode = false }) {
  const model = 'claude-3-5-sonnet-20241022';
  const startTime = Date.now();

  // If using a mock key, use the local mock generator
  if (isMockKey) {
    logger.info(`[MOCK MODE] Simulating Claude call for route: ${route}`);
    try {
      const mockResponseText = getMockClaudeResponse(systemPrompt, userPrompt);
      const latency = Date.now() - startTime;
      
      // Async log writing (fire-and-forget)
      AuditLog.create({
        route,
        model: `${model} (MOCK)`,
        promptTokensEstimate: 50,
        completionTokensEstimate: 100,
        latencyMs: latency,
        success: true
      }).catch(err => logger.error(`AuditLog fail: ${err.message}`));

      if (jsonMode) {
        return extractJSON(mockResponseText);
      }
      return mockResponseText;
    } catch (error) {
      throw new ApiError(502, `Mock AI service failure: ${error.message}`);
    }
  }

  let attempt = 0;
  const maxAttempts = 3;
  let lastError = null;

  while (attempt < maxAttempts) {
    attempt++;
    const currentStart = Date.now();
    try {
      logger.info(`Anthropic call attempt ${attempt}/${maxAttempts} for route: ${route}`);
      
      // Call Claude API with a timeout
      const response = await Promise.race([
        anthropicClient.messages.create({
          model,
          max_tokens: 2000,
          system: systemPrompt,
          messages: [{ role: 'user', content: userPrompt }]
        }),
        new Promise((_, reject) =>
          setTimeout(() => reject(new Error('Request Timeout (15s)')), 15000)
        )
      ]);

      const text = response.content.map(block => block.text).join('\n');
      const inputTokens = response.usage ? response.usage.input_tokens : 0;
      const outputTokens = response.usage ? response.usage.output_tokens : 0;
      const totalLatency = Date.now() - startTime;

      // Log success audit log (fire-and-forget)
      AuditLog.create({
        route,
        model,
        promptTokensEstimate: inputTokens,
        completionTokensEstimate: outputTokens,
        latencyMs: totalLatency,
        success: true
      }).catch(err => logger.error(`AuditLog fail: ${err.message}`));

      if (jsonMode) {
        try {
          return extractJSON(text);
        } catch (parseError) {
          throw new ApiError(502, 'AI response could not be parsed, please retry', [parseError.message]);
        }
      }
      return text;

    } catch (error) {
      lastError = error;
      logger.warn(`Anthropic attempt ${attempt} failed: ${error.message}`);
      
      // Delay before next retry
      if (attempt < maxAttempts) {
        await new Promise(resolve => setTimeout(resolve, 1000 * attempt));
      }
    }
  }

  // If all attempts failed
  const totalLatency = Date.now() - startTime;
  AuditLog.create({
    route,
    model,
    promptTokensEstimate: 0,
    completionTokensEstimate: 0,
    latencyMs: totalLatency,
    success: false,
    errorMessage: lastError.message
  }).catch(err => logger.error(`AuditLog fail: ${err.message}`));

  throw new ApiError(502, `AI service unavailable: ${lastError.message}`);
}

/**
 * Canned mock response generator for offline development
 */
function getMockClaudeResponse(systemPrompt, userPrompt) {
  const userPromptLower = userPrompt.toLowerCase();

  // 1. Fact Extraction Mock
  if (systemPrompt.includes('extract structured facts') || systemPrompt.includes('facts')) {
    if (userPromptLower.includes('bihar') && userPromptLower.includes('kisan')) {
      return JSON.stringify({
        state: 'Bihar',
        occupation: 'Farmer',
        land_holding_acres: 2,
        annual_income_inr: 80000,
        social_category: 'OBC',
        age: 42,
        gender: 'Male',
        household_type: 'rural',
        marital_status: 'Married'
      });
    }
    if (userPromptLower.includes('widow') || userPromptLower.includes('68')) {
      return JSON.stringify({
        state: 'Andhra Pradesh',
        occupation: 'Unemployed',
        age: 68,
        gender: 'Female',
        marital_status: 'Widow',
        annual_income_inr: 0,
        housing_status: 'kutcha/hut',
        household_type: 'rural'
      });
    }
    if (userPromptLower.includes('scholarship') || userPromptLower.includes('sc student')) {
      return JSON.stringify({
        state: 'Uttar Pradesh',
        occupation: 'Student',
        class_grade: 10,
        social_category: 'SC',
        family_annual_income_inr: 180000,
        age: 15,
        gender: 'Male'
      });
    }
    // Generic fallback for facts
    return JSON.stringify({
      state: 'All India',
      occupation: 'Labourer',
      age: 35,
      gender: 'Male',
      annual_income_inr: 96000,
      social_category: 'GEN',
      household_type: 'rural'
    });
  }

  // 2. Scheme Match Mock
  if (systemPrompt.includes('eligibility reasoning engine') || systemPrompt.includes('matchedSchemes')) {
    if (userPromptLower.includes('bihar') || userPromptLower.includes('farmer')) {
      return JSON.stringify([
        { scheme_id: 'CS003', confidence: 'Medium', why: 'Rural kucha house owner qualifies for construction assistance.' }
      ]);
    }
    return JSON.stringify([
      { scheme_id: 'CS010', confidence: 'High', why: 'Every citizen qualifies for Jan Dhan financial inclusion account.' },
      { scheme_id: 'CS012', confidence: 'High', why: 'Unorganized sector workers qualify for e-Shram benefits.' }
    ]);
  }

  // 3. Application Draft Mock
  if (systemPrompt.includes('cover note') || systemPrompt.includes('draft a plain-language')) {
    return `To,\nThe Block Development Officer\nSub: Application for Welfare Benefits\n\nRespected Sir/Madam,\n\nI am writing to formally apply for the scheme. I meet all the eligibility criteria including state, age, and occupation boundaries. Please find my Aadhaar card, bank account records, and local income declarations attached.\n\nThank you.\n\nYours faithfully,\n[Applicant Signature]`;
  }

  // 4. Rejection Explainer Mock
  if (systemPrompt.includes('rejection') || systemPrompt.includes('appeal_letter')) {
    if (userPromptLower.includes('br-pmk') || userPromptLower.includes('pm-kisan')) {
      return JSON.stringify({
        plain_reason: 'Your land records in the government system are not correctly matched to your Aadhaar number, so the Revenue office could not confirm you actually own the land you registered.',
        next_step: 'Visit the local revenue (Tehsil) office with your original land deeds (Khasra/Khatauni) and Aadhaar to correct the mismatch.',
        appeal_letter: 'To,\nThe Revenue Officer\nTehsil Office, Bihar\n\nSubject: Grievance regarding Aadhaar-Land linking for PM-KISAN (Ref: BR-PMK-2026-441209)\n\nRespected Sir,\n\nMy PM-KISAN application was rejected due to an Aadhaar-land linkage mismatch. I am attaching my original land deed documents along with my Aadhaar card to request re-verification and seeding update in the portal.\n\nThank you.\n\nYours sincerely,\n[Your Name]'
      });
    }
    return JSON.stringify({
      plain_reason: 'The notice indicates that your application lacks updated verification documents (such as income certificate format or signature) for the current financial cycle.',
      next_step: 'Obtain a fresh income certificate from the competent local authority and submit it with proper signatures.',
      appeal_letter: 'To,\nThe Verification Officer\n\nSubject: Rectified documentation submission for application verification\n\nRespected Officer,\n\nI am resubmitting my application files with the correct current-year income certificates and signature sign-offs as highlighted in the rejection notice. Kindly review and process.\n\nYours sincerely,\n[Your Name]'
    });
  }

  return 'Mock Claude response completed successfully.';
}

module.exports = {
  callClaude
};
