
const mongoose = require("mongoose");

const applicationReviewSchema = new mongoose.Schema(
  {
    applicationId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Application",
      required: true,
      index: true,
    },

    reviewerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    decision: {
      type: String,
      enum: ["accepted", "rejected", "correction_requested"],
      required: true,
    },

    reason: {
      type: String,
      required: true,
      trim: true,
    },

    checklistItemId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "ApplicationDocument",
      default: null,
    },

    reviewedAt: {
      type: Date,
      default: Date.now,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model(
  "ApplicationReview",
  applicationReviewSchema
);
