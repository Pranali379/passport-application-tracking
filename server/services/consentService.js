
const mongoose = require("mongoose");

const Application = require("../models/Application");
const ConsentRecord = require("../models/ConsentRecord");
const ApplicationDocument = require("../models/ApplicationDocument");
const DigiLockerConnection = require("../models/DigiLockerConnection");
const AuditEvent = require("../models/AuditEvent");

async function grantConsent({
  applicationId,
  userId,
  purpose,
  scopes,
}) {
  const session = await mongoose.startSession();
  const correlationId = new mongoose.Types.ObjectId().toString();

  try {
    let consent;

    await session.withTransaction(async () => {
      const application = await Application.findOne({
        _id: applicationId,
        applicantId: userId,
      }).session(session);

      if (!application) {
        throw new Error("Application not found or access denied.");
      }

      if (!purpose || !purpose.trim() || !Array.isArray(scopes) || scopes.length === 0) {
        throw new Error("Consent purpose and scopes are required.");
      }

      consent = await ConsentRecord.create(
        [{
          userId,
          applicationId,
          purpose: purpose.trim(),
          scopes,
          status: "granted",
          retentionNotice:
            "Synthetic provider data is retained only for this application workflow and can be made inaccessible when consent is withdrawn.",
        }],
        { session }
      );

      await AuditEvent.create(
        [{
          actorId: userId,
          actorRole: "applicant",
          action: "DIGILOCKER_CONSENT_GRANTED",
          resourceType: "ConsentRecord",
          resourceId: consent[0]._id.toString(),
          outcome: "success",
          reason: "Applicant granted purpose-specific consent.",
          correlationId,
        }],
        { session }
      );

      consent = consent[0];
    });

    return consent;
  } finally {
    await session.endSession();
  }
}

async function withdrawConsent({ consentId, userId }) {
  const session = await mongoose.startSession();
  const correlationId = new mongoose.Types.ObjectId().toString();

  try {
    let withdrawnConsent;

    await session.withTransaction(async () => {
      const consent = await ConsentRecord.findOne({
        _id: consentId,
        userId,
        status: "granted",
      }).session(session);

      if (!consent) {
        throw new Error("Active consent not found.");
      }

      consent.status = "withdrawn";
      consent.withdrawnAt = new Date();

      await consent.save({ session });

      await DigiLockerConnection.updateMany(
        {
          consentRecordId: consent._id,
          status: { $in: ["pending", "connected"] },
        },
        {
          $set: {
            status: "revoked",
            revokedAt: new Date(),
          },
        },
        { session }
      );

      await ApplicationDocument.updateMany(
        {
          applicationId: consent.applicationId,
          source: "mock_digilocker",
        },
        {
          $set: { isAccessible: false },
        },
        { session }
      );

      await AuditEvent.create(
        [{
          actorId: userId,
          actorRole: "applicant",
          action: "DIGILOCKER_CONSENT_WITHDRAWN",
          resourceType: "ConsentRecord",
          resourceId: consent._id.toString(),
          outcome: "success",
          reason: "Applicant withdrew DigiLocker consent.",
          correlationId,
        }],
        { session }
      );

      withdrawnConsent = consent;
    });

    return withdrawnConsent;
  } finally {
    await session.endSession();
  }
}

module.exports = {
  grantConsent,
  withdrawConsent,
};
