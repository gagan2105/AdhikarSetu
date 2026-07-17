const Scheme = require('../models/Scheme');
const ApiError = require('../utils/ApiError');
const ApiResponse = require('../utils/ApiResponse');
const asyncHandler = require('../utils/asyncHandler');

/**
 * Get schemes with filtering, search, and pagination
 */
const getSchemes = asyncHandler(async (req, res) => {
  const { category, state, search, page = 1, limit = 10 } = req.query;
  const filter = { isActive: true };

  if (category) {
    filter.category = category;
  }
  
  if (state && state !== 'All India') {
    // If state filter is set, return either "All India" (applicable everywhere) or matching state
    filter.state = { $in: ['All India', new RegExp(state, 'i')] };
  }

  if (search) {
    filter.$or = [
      { name: { $regex: search, $options: 'i' } },
      { ministryDepartment: { $regex: search, $options: 'i' } },
      { category: { $regex: search, $options: 'i' } },
      { targetGroup: { $regex: search, $options: 'i' } },
      { schemeId: { $regex: search, $options: 'i' } }
    ];
  }

  const p = Math.max(1, parseInt(page, 10));
  const l = Math.max(1, parseInt(limit, 10));
  const skip = (p - 1) * l;

  const total = await Scheme.countDocuments(filter);
  const schemes = await Scheme.find(filter)
    .sort({ schemeId: 1 })
    .skip(skip)
    .limit(l);

  res.status(200).json(
    new ApiResponse(200, {
      schemes,
      pagination: {
        total,
        page: p,
        limit: l,
        pages: Math.ceil(total / l)
      }
    }, 'Schemes retrieved successfully')
  );
});

/**
 * Get a specific scheme by schemeId (e.g. CS001)
 */
const getSchemeById = asyncHandler(async (req, res) => {
  const { schemeId } = req.params;
  const scheme = await Scheme.findOne({ schemeId, isActive: true });

  if (!scheme) {
    throw new ApiError(404, `Scheme with ID ${schemeId} not found`);
  }

  res.status(200).json(
    new ApiResponse(200, scheme, 'Scheme retrieved successfully')
  );
});

module.exports = {
  getSchemes,
  getSchemeById
};
