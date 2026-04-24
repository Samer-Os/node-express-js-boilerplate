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

module.exports = mongoose.model("RefreshToken", refreshTokenSchema);
