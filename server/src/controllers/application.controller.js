const Application = require('../models/Application');
const EligibilityQuery = require('../models/EligibilityQuery');
const { generateApplicationDraft } = require('../services/draftGeneration.service');
const ApiError = require('../utils/ApiError');
const ApiResponse = require('../utils/ApiResponse');
const asyncHandler = require('../utils/asyncHandler');

/**
 * Draft a scheme cover letter application from a previous eligibility query (Auth or Guest required)
 */
const draftApplication = asyncHandler(async (req, res) => {
  const { eligibilityQueryId, schemeId } = req.body;
  const user = req.user;

  // Find the query and check ownership
  const query = await EligibilityQuery.findById(eligibilityQueryId);
  if (!query) {
    throw new ApiError(404, 'Eligibility query not found');
  }

  // Validate ownership
  if (user.isGuest) {
    if (query.guestId !== user.guestId) {
      throw new ApiError(403, 'Unauthorized access to this query');
    }
  } else {
    if (query.userId?.toString() !== user._id.toString()) {
      throw new ApiError(403, 'Unauthorized access to this query');
    }
  }

  // Generate draft text via Claude API
  const draftText = await generateApplicationDraft(query.extractedFacts, schemeId);

  // Persist Application record
  const applicationData = {
    eligibilityQueryId,
    schemeId,
    draftText,
    status: 'draft'
  };

  if (user.isGuest) {
    applicationData.guestId = user.guestId;
  } else {
    applicationData.userId = user._id;
  }

  const savedApplication = await Application.create(applicationData);

  res.status(201).json(
    new ApiResponse(201, savedApplication, 'Application draft created successfully')
  );
});

/**
 * Get details of a saved application draft (Auth or Guest required)
 */
const getApplicationById = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const user = req.user;

  const application = await Application.findById(id);
  if (!application) {
    throw new ApiError(404, 'Application draft not found');
  }

  // Validate ownership
  if (user.isGuest) {
    if (application.guestId !== user.guestId) {
      throw new ApiError(403, 'Unauthorized access to this application draft');
    }
  } else {
    if (application.userId?.toString() !== user._id.toString()) {
      throw new ApiError(403, 'Unauthorized access to this application draft');
    }
  }

  res.status(200).json(
    new ApiResponse(200, application, 'Application draft retrieved successfully')
  );
});

/**
 * Update the status or text of an application draft (Auth or Guest required)
 */
const updateApplication = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { draftText, status } = req.body;
  const user = req.user;

  const application = await Application.findById(id);
  if (!application) {
    throw new ApiError(404, 'Application draft not found');
  }

  // Validate ownership
  if (user.isGuest) {
    if (application.guestId !== user.guestId) {
      throw new ApiError(403, 'Unauthorized access to this application draft');
    }
  } else {
    if (application.userId?.toString() !== user._id.toString()) {
      throw new ApiError(403, 'Unauthorized access to this application draft');
    }
  }

  // Update properties if provided
  if (draftText !== undefined) {
    application.draftText = draftText;
  }
  if (status !== undefined) {
    if (!['draft', 'edited', 'submitted'].includes(status)) {
      throw new ApiError(400, 'Invalid status value');
    }
    application.status = status;
  }

  await application.save();

  res.status(200).json(
    new ApiResponse(200, application, 'Application draft updated successfully')
  );
});

module.exports = {
  draftApplication,
  getApplicationById,
  updateApplication
};
