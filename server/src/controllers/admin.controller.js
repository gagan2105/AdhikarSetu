const Scheme = require('../models/Scheme');
const ApiError = require('../utils/ApiError');
const ApiResponse = require('../utils/ApiResponse');
const asyncHandler = require('../utils/asyncHandler');

/**
 * Create a new welfare scheme (Admin only)
 */
const createScheme = asyncHandler(async (req, res) => {
  const { schemeId, name, level, state, ministryDepartment, category, targetGroup, eligibilityRules, benefitType, benefitAmount, applicationMode, documentsRequired, officialWebsite } = req.body;

  // Check if schemeId already exists
  const existingScheme = await Scheme.findOne({ schemeId });
  if (existingScheme) {
    throw new ApiError(400, `Scheme with ID ${schemeId} already exists`);
  }

  const scheme = await Scheme.create({
    schemeId,
    name,
    level,
    state: state || 'All India',
    ministryDepartment,
    category,
    targetGroup,
    eligibilityRules,
    benefitType,
    benefitAmount,
    applicationMode,
    documentsRequired: documentsRequired || [],
    officialWebsite: officialWebsite || '',
    lastVerified: new Date(),
    isActive: true
  });

  res.status(201).json(
    new ApiResponse(201, scheme, 'Scheme created successfully')
  );
});

/**
 * Update an existing scheme (Admin only)
 */
const updateScheme = asyncHandler(async (req, res) => {
  const { schemeId } = req.params;

  const scheme = await Scheme.findOne({ schemeId });
  if (!scheme) {
    throw new ApiError(404, `Scheme with ID ${schemeId} not found`);
  }

  // Update fields with provided body data
  const updatableFields = [
    'name', 'level', 'state', 'ministryDepartment', 'category', 'targetGroup',
    'eligibilityRules', 'benefitType', 'benefitAmount', 'applicationMode',
    'documentsRequired', 'officialWebsite', 'isActive'
  ];

  updatableFields.forEach(field => {
    if (req.body[field] !== undefined) {
      scheme[field] = req.body[field];
    }
  });

  scheme.lastVerified = new Date();
  await scheme.save();

  res.status(200).json(
    new ApiResponse(200, scheme, 'Scheme updated successfully')
  );
});

/**
 * Soft delete an existing scheme by setting isActive=false (Admin only)
 */
const deleteScheme = asyncHandler(async (req, res) => {
  const { schemeId } = req.params;

  const scheme = await Scheme.findOne({ schemeId });
  if (!scheme) {
    throw new ApiError(404, `Scheme with ID ${schemeId} not found`);
  }

  scheme.isActive = false;
  await scheme.save();

  res.status(200).json(
    new ApiResponse(200, null, 'Scheme soft-deleted successfully')
  );
});

module.exports = {
  createScheme,
  updateScheme,
  deleteScheme
};
