
const mongoose = require("mongoose");

const consentRecordSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    applicationId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Application",
      required: true,
    },

    purpose: {
      type: String,
      required: true,
    },

    scopes: [{
      type: String,
      required: true,
    }],

    status: {
      type: String,
      enum: ["granted", "withdrawn", "expired"],
      default: "granted",
    },

    grantedAt: {
      type: Date,
      default: Date.now,
    },

    withdrawnAt: {
      type: Date,
      default: null,
    },

    retentionNotice: {
      type: String,
      required: true,
    },
  },
  { timestamps: true }
);

consentRecordSchema.index({
  userId: 1,
  applicationId: 1,
  status: 1,
});

module.exports = mongoose.model(
  "ConsentRecord",
  consentRecordSchema
);
