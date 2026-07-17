const mongoose = require('mongoose');

const matchedSchemeSchema = new mongoose.Schema({
  schemeId: {
    type: String,
    required: true
  },
  confidence: {
    type: String,
    enum: ['High', 'Medium', 'Low'],
    required: true
  },
  why: {
    type: String,
    required: true
  }
}, { _id: false });

const eligibilityQuerySchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null
    },
    guestId: {
      type: String,
      default: null
    },
    rawInputText: {
      type: String,
      required: true
    },
    inputLanguage: {
      type: String,
      default: 'en-IN'
    },
    extractedFacts: {
      type: mongoose.Schema.Types.Mixed,
      required: true,
      default: {}
    },
    matchedSchemes: {
      type: [matchedSchemeSchema],
      default: []
    }
  },
  {
    timestamps: { createdAt: true, updatedAt: false } // only needs createdAt
  }
);

// Index to quickly pull history for a user or a guest session
eligibilityQuerySchema.index({ userId: 1, guestId: 1, createdAt: -1 });

module.exports = mongoose.model('EligibilityQuery', eligibilityQuerySchema);
