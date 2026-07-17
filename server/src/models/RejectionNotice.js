const mongoose = require('mongoose');

const rejectionNoticeSchema = new mongoose.Schema(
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
    originalText: {
      type: String,
      required: true
    },
    inputMethod: {
      type: String,
      enum: ['typed', 'voice', 'upload'],
      required: true
    },
    plainReason: {
      type: String,
      required: true
    },
    nextStep: {
      type: String,
      required: true
    },
    appealLetterDraft: {
      type: String,
      required: true
    },
    schemeGuess: {
      type: String,
      default: null
    }
  },
  {
    timestamps: { createdAt: true, updatedAt: false } // only needs createdAt
  }
);

rejectionNoticeSchema.index({ userId: 1, guestId: 1, createdAt: -1 });

module.exports = mongoose.model('RejectionNotice', rejectionNoticeSchema);
