
const crypto = require("crypto");
const mongoose = require("mongoose");

const Application = require("../models/Application");
const ConsentRecord = require("../models/ConsentRecord");
const DigiLockerConnection = require("../models/DigiLockerConnection");
const AuditEvent = require("../models/AuditEvent");

const MockDigiLockerProvider = require("./mockDigiLockerProvider");

const provider = new MockDigiLockerProvider();

async function startConnection({ applicationId, userId }) {
  const application = await Application.findOne({
    _id: applicationId,
    applicantId: userId,
  });

  if (!application) {
    throw new Error("Application not found or access denied.");
  }

  const consent = await ConsentRecord.findOne({
    applicationId,
    userId,
    status: "granted",
    purpose: "digilocker_document_access",
  }).sort({ createdAt: -1 });

  if (!consent) {
    throw new Error("Active DigiLocker consent is required.");
  }

  const state = crypto.randomBytes(32).toString("hex");
  const stateHash = crypto.createHash("sha256").update(state).digest("hex");
  const stateExpiresAt = new Date(Date.now() + 5 * 60 * 1000);

  const connection = await DigiLockerConnection.create({
    applicationId,
    userId,
    consentRecordId: consent._id,
    provider: "mock_digilocker",
    status: "pending",
    stateHash,
    stateExpiresAt,
  });

  return {
    success: true,
    message: "Mock DigiLocker connection initiated.",
    connectionId: connection._id,
    state,
    expiresAt: stateExpiresAt,
    simulation: true,
  };
}

async function processCallback({ connectionId, state, eventId }) {
  const correlationId = new mongoose.Types.ObjectId().toString();

  if (!mongoose.isValidObjectId(connectionId)) {
    throw new Error("Invalid connection ID.");
  }

  if (
    !state ||
    !eventId ||
    typeof eventId !== "string" ||
    eventId.length > 128
  ) {
    throw new Error("Valid state and callback event ID are required.");
  }

  const stateHash = crypto.createHash("sha256").update(state).digest("hex");
  const session = await mongoose.startSession();

  try {
    let result;

    await session.withTransaction(async () => {
      const connection = await DigiLockerConnection.findOne({
        _id: connectionId,
        stateHash,
      }).session(session);

      if (!connection) {
        throw new Error("Invalid connection state.");
      }

      // Same connection and same event ID: safely ignore duplicate.
      if (
        connection.status === "connected" &&
        connection.callbackEventId === eventId
      ) {
        result = {
          success: true,
          message: "Duplicate callback safely ignored.",
          duplicate: true,
          simulation: true,
        };
        return;
      }

      if (connection.status !== "pending") {
        throw new Error("Connection is no longer pending.");
      }

      if (!connection.stateExpiresAt || connection.stateExpiresAt < new Date()) {
        throw new Error("Connection state has expired.");
      }

      const reusedEvent = await DigiLockerConnection.findOne({
        callbackEventId: eventId,
      }).session(session);

      if (reusedEvent) {
        throw new Error("Callback event ID has already been processed.");
      }

      const consent = await ConsentRecord.findOne({
        _id: connection.consentRecordId,
        userId: connection.userId,
        applicationId: connection.applicationId,
        status: "granted",
      }).session(session);

      if (!consent) {
        throw new Error("Consent is no longer active.");
      }

      const providerResult = await provider.connect();

      connection.status = "connected";
      connection.providerSubjectReference = providerResult.subjectReference;
      connection.callbackEventId = eventId;
      connection.callbackProcessedAt = new Date();
      connection.connectedAt = new Date();

      await connection.save({ session });

      await AuditEvent.create(
        [{
          actorId: connection.userId,
          actorRole: "applicant",
          action: "DIGILOCKER_CONNECTION_COMPLETED",
          resourceType: "DigiLockerConnection",
          resourceId: connection._id.toString(),
          outcome: "success",
          reason: "Mock provider callback processed.",
          correlationId,
        }],
        { session }
      );

      result = {
        success: true,
        message: "Mock DigiLocker connection completed.",
        duplicate: false,
        simulation: true,
      };
    });

    return result;
  } finally {
    await session.endSession();
  }
}

module.exports = {
  startConnection,
  processCallback,
};
