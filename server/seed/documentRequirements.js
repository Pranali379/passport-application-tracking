
require("dotenv").config();

const mongoose = require("mongoose");
const DocumentRequirement = require("../models/DocumentRequirement");

const requirements = [
  {
    applicationType: "fresh",
    scenario: "standard",
    documentType: "identity_proof",
    label: "Identity Proof",
    description: "A valid identity proof document.",
    isRequired: true,
  },
  {
    applicationType: "fresh",
    scenario: "standard",
    documentType: "address_proof",
    label: "Address Proof",
    description: "A valid address proof document.",
    isRequired: true,
  },
  {
    applicationType: "fresh",
    scenario: "standard",
    documentType: "date_of_birth_proof",
    label: "Date of Birth Proof",
    description: "A valid document supporting date of birth.",
    isRequired: true,
  },
  {
    applicationType: "fresh",
    scenario: "standard",
    documentType: "photograph",
    label: "Photograph",
    description: "A recent applicant photograph.",
    isRequired: true,
  },
  {
    applicationType: "reissue",
    scenario: "standard",
    documentType: "identity_proof",
    label: "Identity Proof",
    description: "A valid identity proof document.",
    isRequired: true,
  },
  {
    applicationType: "reissue",
    scenario: "standard",
    documentType: "address_proof",
    label: "Address Proof",
    description: "A valid address proof document.",
    isRequired: true,
  },
  {
    applicationType: "reissue",
    scenario: "standard",
    documentType: "existing_passport",
    label: "Existing Passport",
    description: "Details of the existing passport for reissue.",
    isRequired: true,
  },
];

async function seedRequirements() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("Connected to MongoDB Atlas.");

    for (const requirement of requirements) {
      await DocumentRequirement.updateOne(
        {
          applicationType: requirement.applicationType,
          scenario: requirement.scenario,
          documentType: requirement.documentType,
          version: 1,
        },
        {
          $set: requirement,
        },
        {
          upsert: true,
        }
      );
    }

    const count = await DocumentRequirement.countDocuments();

    console.log("Document requirements seeded successfully.");
    console.log("Total requirements:", count);
  } catch (error) {
    console.error("Seeding failed:", error.message);
  } finally {
    await mongoose.disconnect();
  }
}

seedRequirements();
