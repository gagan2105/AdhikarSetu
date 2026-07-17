const { extractFacts } = require('../services/factExtraction.service');
const { matchEligibility } = require('../services/eligibilityMatch.service');
const EligibilityQuery = require('../models/EligibilityQuery');
const ApiResponse = require('../utils/ApiResponse');
const asyncHandler = require('../utils/asyncHandler');
const ApiError = require('../utils/ApiError');

/**
 * Extract structured facts from text (Public)
 */
const extract = asyncHandler(async (req, res) => {
  const { rawInputText, inputLanguage } = req.body;
  const facts = await extractFacts(rawInputText, inputLanguage);

  res.status(200).json(
    new ApiResponse(200, { extractedFacts: facts }, 'Facts extracted successfully')
  );
});

/**
 * Match structured facts to active schemes (Public)
 */
const match = asyncHandler(async (req, res) => {
  const { extractedFacts } = req.body;
  const matchedSchemes = await matchEligibility(extractedFacts);

  res.status(200).json(
    new ApiResponse(200, { matchedSchemes }, 'Eligibility matching completed')
  );
});

/**
 * Extract + Match + Persist Query (Auth or Guest required)
 */
const processQuery = asyncHandler(async (req, res) => {
  const { rawInputText, inputLanguage } = req.body;
  const user = req.user; // populated by auth middleware

  // 1. Extract facts
  const extractedFacts = await extractFacts(rawInputText, inputLanguage);

  // 2. Perform scheme matching
  const matches = await matchEligibility(extractedFacts);

  // 3. Persist search query
  const queryData = {
    rawInputText,
    inputLanguage: inputLanguage || 'hi-IN',
    extractedFacts,
    matchedSchemes: matches.map(m => ({
      schemeId: m.schemeId || m.scheme_id,
      confidence: m.confidence,
      why: m.why
    }))
  };

  if (user.isGuest) {
    queryData.guestId = user.guestId;
  } else {
    queryData.userId = user._id;
  }

  const savedQuery = await EligibilityQuery.create(queryData);

  res.status(200).json(
    new ApiResponse(200, savedQuery, 'Eligibility evaluation saved successfully')
  );
});

/**
 * Retrieve past queries for the user/guest session
 */
const getHistory = asyncHandler(async (req, res) => {
  const user = req.user;
  const filter = {};

  if (user.isGuest) {
    filter.guestId = user.guestId;
  } else {
    filter.userId = user._id;
  }

  const queries = await EligibilityQuery.find(filter)
    .sort({ createdAt: -1 })
    .limit(30);

  res.status(200).json(
    new ApiResponse(200, queries, 'Eligibility query history retrieved successfully')
  );
});

module.exports = {
  extract,
  match,
  processQuery,
  getHistory
};
