
const mongoose = require("mongoose");

const applicationDocumentSchema = new mongoose.Schema(
  {
    applicationId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Application",
      required: true,
      index: true,
    },

    requirementId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "DocumentRequirement",
      required: true,
    },

    documentType: {
      type: String,
      required: true,
    },

    source: {
      type: String,
      enum: ["mock_digilocker", "upload"],
      required: true,
    },

    providerReference: {
      type: String,
      default: null,
    },

    fileReference: {
      type: String,
      default: null,
    },

    metadata: {
      fileName: String,
      mimeType: String,
      fileSize: Number,
    },

    verificationStatus: {
      type: String,
      enum: ["pending", "verified", "rejected"],
      default: "pending",
    },

    rejectionReason: {
      type: String,
      default: null,
    },

    linkedAt: {
      type: Date,
      default: Date.now,
    },

    isAccessible: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model(
  "ApplicationDocument",
  applicationDocumentSchema
);
