const mongoose = require("mongoose");

const refreshTokenSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.ObjectId,
      ref: "User",
      required: true,
    },
    token: {
      type: String,
      required: true,
      unique: true,
    },
    expires: {
      type: Date,
      required: true,
    },
    revoked: {
      type: Boolean,
      default: false,
    },
    revokedAt: Date,
    ipAddress: String,
    userAgent: String,
  },
  {
    timestamps: true,
  },
);

// Compound index for the session-limiting query in authController
refreshTokenSchema.index({ user: 1, revoked: 1, expires: 1 });

// TTL index: MongoDB will automatically delete expired tokens
refreshTokenSchema.index({ expires: 1 }, { expireAfterSeconds: 0 });

module.exports = mongoose.model("RefreshToken", refreshTokenSchema);
