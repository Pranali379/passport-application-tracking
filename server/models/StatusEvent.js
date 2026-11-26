
const mongoose = require("mongoose");
const APPLICATION_STATUSES = require("../constants/applicationStatuses");

const statusEventSchema = new mongoose.Schema(
  {
    applicationId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Application",
      required: true,
      index: true,
    },

    previousStatus: {
      type: String,
      enum: Object.values(APPLICATION_STATUSES),
      default: null,
    },

    newStatus: {
      type: String,
      enum: Object.values(APPLICATION_STATUSES),
      required: true,
    },

    actorId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    actorRole: {
      type: String,
      enum: ["applicant", "operator", "admin"],
      required: true,
    },

    reason: {
      type: String,
      required: true,
    },

    correlationId: {
      type: String,
      required: true,
    },

    changedAt: {
      type: Date,
      default: Date.now,
    },
  },
  { timestamps: true }
);

statusEventSchema.index({
  applicationId: 1,
  changedAt: -1,
});

module.exports = mongoose.model("StatusEvent", statusEventSchema);
