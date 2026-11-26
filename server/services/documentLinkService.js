
const Application = require("../models/Application");
const ApplicationDocument = require("../models/ApplicationDocument");
const DocumentRequirement = require("../models/DocumentRequirement");
const ConsentRecord = require("../models/ConsentRecord");
const DigiLockerConnection = require("../models/DigiLockerConnection");

const MockDigiLockerProvider = require("./mockDigiLockerProvider");

const provider = new MockDigiLockerProvider();

async function linkDigiLockerDocument({
  applicationId,
  userId,
  providerReference,
}) {
  if (!providerReference) {
    throw new Error("Provider document reference is required.");
  }

  const application = await Application.findOne({
    _id: applicationId,
    applicantId: userId,
  });

  if (!application) {
    throw new Error("Application not found or access denied.");
  }

  const connection = await DigiLockerConnection.findOne({
    applicationId,
    userId,
    status: "connected",
  });

  if (!connection) {
    throw new Error("Active DigiLocker connection not found.");
  }

  const consent = await ConsentRecord.findOne({
    _id: connection.consentRecordId,
    userId,
    applicationId,
    status: "granted",
  });

  if (!consent) {
    throw new Error("Active consent is required to link documents.");
  }

  // Only link documents actually returned by the mock provider.
  const providerDocuments = await provider.getDocuments();

  const selectedDocument = providerDocuments.find(
    (document) => document.providerReference === providerReference
  );

  if (!selectedDocument) {
    throw new Error("Document not found in mock DigiLocker.");
  }

  const requirement = await DocumentRequirement.findOne({
    applicationType: application.applicationType,
    scenario: application.scenario,
    documentType: selectedDocument.documentType,
    isActive: true,
  });

  if (!requirement) {
    throw new Error("No matching document requirement found.");
  }

  // Make linking idempotent for the same application and provider reference.
  const existingDocument = await ApplicationDocument.findOne({
    applicationId,
    providerReference,
  });

  if (existingDocument) {
    if (!existingDocument.isAccessible) {
      throw new Error("This linked document is no longer accessible.");
    }

    return {
      success: true,
      message: "Document is already linked.",
      document: existingDocument,
    };
  }

  const linkedDocument = await ApplicationDocument.create({
    applicationId,
    requirementId: requirement._id,
    documentType: selectedDocument.documentType,
    source: "mock_digilocker",
    providerReference: selectedDocument.providerReference,
    metadata: {
      fileName: selectedDocument.documentName,
      mimeType: selectedDocument.mimeType,
    },
    verificationStatus: "pending",
    isAccessible: true,
  });

  return {
    success: true,
    simulation: true,
    message: "Mock DigiLocker document linked successfully.",
    document: linkedDocument,
  };
}

module.exports = { linkDigiLockerDocument };
