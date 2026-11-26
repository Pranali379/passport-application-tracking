
const mongoose = require("mongoose");

const digiLockerConnectionSchema = new mongoose.Schema(
  {
    applicationId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Application",
      required: true,
    },

    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    consentRecordId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "ConsentRecord",
      required: true,
    },

    provider: {
      type: String,
      default: "mock_digilocker",
    },

    providerSubjectReference: {
      type: String,
      default: null,
    },

    status: {
      type: String,
      enum: ["pending", "connected", "revoked", "failed"],
      default: "pending",
    },

    stateHash: {
      type: String,
      select: false,
    },

    stateExpiresAt: Date,

    callbackEventId: {
      type: String,
    },

    callbackProcessedAt: Date,

    connectedAt: Date,
    revokedAt: Date,
  },
  { timestamps: true }
);
digiLockerConnectionSchema.index(
  { callbackEventId: 1 },
  {
    unique: true,
    partialFilterExpression: {
      callbackEventId: { $type: "string" },
    },
  }
);

digiLockerConnectionSchema.index(
  { callbackEventId: 1 },
  { unique: true, sparse: true }
);

module.exports = mongoose.model(
  "DigiLockerConnection",
  digiLockerConnectionSchema
);
