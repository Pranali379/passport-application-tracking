
const crypto = require("crypto");

const Application = require("../models/Application");
const ApplicationDocument = require("../models/ApplicationDocument");
const DocumentRequirement = require("../models/DocumentRequirement");

async function uploadFallbackDocument({
  applicationId,
  userId,
  documentType,
  fileName,
  mimeType,
  fileSize,
}) {
  if (!applicationId || !userId) {
    throw new Error("Application and user information are required.");
  }

  if (!documentType || !fileName || !mimeType || !fileSize) {
    throw new Error("All document metadata fields are required.");
  }

  const allowedMimeTypes = [
    "application/pdf",
    "image/jpeg",
    "image/png",
  ];

  if (!allowedMimeTypes.includes(mimeType)) {
    throw new Error("Only PDF, JPEG and PNG files are supported.");
  }

  const maxFileSize = 5 * 1024 * 1024;

  if (!Number.isInteger(fileSize) || fileSize <= 0 || fileSize > maxFileSize) {
    throw new Error("File size must be between 1 byte and 5 MB.");
  }

  const application = await Application.findOne({
    _id: applicationId,
    applicantId: userId,
  });

  if (!application) {
    throw new Error("Application not found or access denied.");
  }

  const requirement = await DocumentRequirement.findOne({
    applicationType: application.applicationType,
    scenario: application.scenario,
    documentType,
    isActive: true,
  });

  if (!requirement) {
    throw new Error("This document is not required for the application.");
  }

  const existingDocument = await ApplicationDocument.findOne({
    applicationId,
    requirementId: requirement._id,
    source: "upload",
    isAccessible: true,
  });

  if (existingDocument) {
    throw new Error("A document for this requirement is already uploaded.");
  }

  // This is a simulated upload. No file content is stored.
  const fileReference = `UPLOAD-${crypto.randomUUID()}`;

  const uploadedDocument = await ApplicationDocument.create({
    applicationId,
    requirementId: requirement._id,
    documentType,
    source: "upload",
    fileReference,
    metadata: {
      fileName,
      mimeType,
      fileSize,
    },
    verificationStatus: "pending",
    isAccessible: true,
  });

  return {
    success: true,
    simulation: true,
    message: "Fallback document upload recorded successfully.",
    document: uploadedDocument,
  };
}

module.exports = { uploadFallbackDocument };
