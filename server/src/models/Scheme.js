const mongoose = require('mongoose');

const eligibilityRulesSchema = new mongoose.Schema({
  minAge: {
    type: Number,
    default: null
  },
  maxAge: {
    type: Number,
    default: null
  },
  gender: {
    type: String,
    default: 'Any'
  },
  socialCategory: {
    type: [String],
    default: ['Any']
  },
  occupation: {
    type: [String],
    default: ['Any']
  },
  maxAnnualIncomeINR: {
    type: Number,
    default: null
  },
  landHoldingMaxHectare: {
    type: Number,
    default: null
  },
  exclusions: {
    type: [String],
    default: []
  }
}, { _id: false });

const schemeSchema = new mongoose.Schema(
  {
    schemeId: {
      type: String,
      required: true,
      unique: true,
      trim: true
    },
    name: {
      type: String,
      required: true,
      trim: true
    },
    level: {
      type: String,
      enum: ['Central', 'State', 'Central (state-implemented)'],
      required: true
    },
    state: {
      type: String,
      required: true,
      default: 'All India'
    },
    ministryDepartment: {
      type: String,
      required: true,
      trim: true
    },
    category: {
      type: String,
      required: true,
      trim: true
    },
    targetGroup: {
      type: String,
      required: true,
      trim: true
    },
    eligibilityRules: {
      type: eligibilityRulesSchema,
      required: true
    },
    benefitType: {
      type: String,
      required: true
    },
    benefitAmount: {
      type: String,
      required: true
    },
    applicationMode: {
      type: String,
      required: true
    },
    documentsRequired: {
      type: [String],
      default: []
    },
    officialWebsite: {
      type: String,
      default: ''
    },
    lastVerified: {
      type: Date,
      default: Date.now
    },
    isActive: {
      type: Boolean,
      default: true
    }
  },
  {
    timestamps: true
  }
);

module.exports = mongoose.model('Scheme', schemeSchema);
