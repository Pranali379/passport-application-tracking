
const mongoose = require("mongoose");
const APPLICATION_STATUSES = require("../constants/applicationStatuses");

const applicationSchema = new mongoose.Schema(
  {
    applicantId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },

    applicationType: {
      type: String,
      enum: ["fresh", "reissue"],
      required: true,
    },

    scenario: {
      type: String,
      default: "standard",
    },

    referenceNumber: {
      type: String,
      unique: true,
      sparse: true,
    },

    status: {
      type: String,
      enum: Object.values(APPLICATION_STATUSES),
      default: APPLICATION_STATUSES.DRAFT,
      required: true,
    },

    submittedAt: {
      type: Date,
      default: null,
    },

    closedAt: {
      type: Date,
      default: null,
    },
  },
  { timestamps: true }
);

applicationSchema.index({ applicantId: 1, status: 1 });

module.exports = mongoose.model("Application", applicationSchema);
