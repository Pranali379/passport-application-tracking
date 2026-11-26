
const mongoose = require("mongoose");

const documentRequirementSchema = new mongoose.Schema(
  {
    applicationType: {
      type: String,
      enum: ["fresh", "reissue"],
      required: true,
    },

    scenario: {
      type: String,
      default: "standard",
    },

    documentType: {
      type: String,
      required: true,
    },

    label: {
      type: String,
      required: true,
    },

    description: String,

    isRequired: {
      type: Boolean,
      default: true,
    },

    version: {
      type: Number,
      default: 1,
    },

    isActive: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true }
);

documentRequirementSchema.index({
  applicationType: 1,
  scenario: 1,
  isActive: 1,
});

module.exports = mongoose.model(
  "DocumentRequirement",
  documentRequirementSchema
);
