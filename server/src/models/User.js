const mongoose = require('mongoose');

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: false
    },
    phone: {
      type: String,
      unique: true,
      sparse: true,
      trim: true
    },
    email: {
      type: String,
      unique: true,
      sparse: true,
      lowercase: true,
      trim: true
    },
    passwordHash: {
      type: String,
      required: function() {
        return !this.isGuest; // Password is required only if it is not a guest session
      }
    },
    role: {
      type: String,
      enum: ['citizen', 'admin'],
      default: 'citizen'
    },
    preferredLanguage: {
      type: String,
      default: 'hi-IN'
    },
    isGuest: {
      type: Boolean,
      default: false
    },
    guestId: {
      type: String,
      index: true,
      unique: true,
      sparse: true // unique index but allows multiple docs without a guestId (e.g. registered users)
    }
  },
  {
    timestamps: true
  }
);

module.exports = mongoose.model('User', userSchema);
