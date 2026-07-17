const mongoose = require('mongoose');

const auditLogSchema = new mongoose.Schema(
  {
    route: {
      type: String,
      required: true
    },
    model: {
      type: String,
      required: true
    },
    promptTokensEstimate: {
      type: Number,
      default: 0
    },
    completionTokensEstimate: {
      type: Number,
      default: 0
    },
    latencyMs: {
      type: Number,
      required: true
    },
    success: {
      type: Boolean,
      required: true
    },
    errorMessage: {
      type: String,
      default: null
    }
  },
  {
    timestamps: { createdAt: true, updatedAt: false } // only needs createdAt
  }
);

auditLogSchema.index({ createdAt: -1 });

module.exports = mongoose.model('AuditLog', auditLogSchema);
