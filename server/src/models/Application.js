const mongoose = require('mongoose');

const applicationSchema = new mongoose.Schema(
  {
    eligibilityQueryId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'EligibilityQuery',
      required: true
    },
    schemeId: {
      type: String,
      required: true
    },
    draftText: {
      type: String,
      required: true
    },
    status: {
      type: String,
      enum: ['draft', 'edited', 'submitted'],
      default: 'draft'
    },
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null
    },
    guestId: {
      type: String,
      default: null
    }
  },
  {
    timestamps: true
  }
);

applicationSchema.index({ userId: 1, guestId: 1, createdAt: -1 });

module.exports = mongoose.model('Application', applicationSchema);
