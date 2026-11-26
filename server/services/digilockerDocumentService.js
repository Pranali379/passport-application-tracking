const Application = require("../models/Application");
const ConsentRecord = require("../models/ConsentRecord");
const DigiLockerConnection = require("../models/DigiLockerConnection");

const MockDigiLockerProvider = require("./mockDigiLockerProvider");

const provider = new MockDigiLockerProvider();

async function getDigiLockerDocuments({ applicationId, userId }) {
  const application = await Application.findOne({
    _id: applicationId,
    applicantId: userId,
  });

  if (!application) {
    throw new Error("Application not found or access denied.");
  }

  // Always check the latest consent for this application.
  const latestConsent = await ConsentRecord.findOne({
    applicationId,
    userId,
    purpose: "digilocker_document_access",
  }).sort({ createdAt: -1 });

  if (
    !latestConsent ||
    latestConsent.status !== "granted" ||
    !latestConsent.scopes.includes("document_read")
  ) {
    throw new Error("Active DigiLocker consent is required to retrieve documents.");
  }

  // Only use a connection created under the latest active consent.
  const connection = await DigiLockerConnection.findOne({
    applicationId,
    userId,
    consentRecordId: latestConsent._id,
    status: "connected",
  });

  if (!connection) {
    throw new Error("Active DigiLocker connection not found.");
  }

  const documents = await provider.getDocuments();

  return {
    success: true,
    simulation: true,
    message: "Synthetic DigiLocker documents retrieved successfully.",
    documents: documents.map((document) => ({
      documentType: document.documentType,
      documentName: document.documentName,
      providerReference: document.providerReference,
      mimeType: document.mimeType,
    })),
  };
}

module.exports = { getDigiLockerDocuments };