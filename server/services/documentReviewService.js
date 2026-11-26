
const mongoose = require("mongoose");

const Application = require("../models/Application");
const ApplicationDocument = require("../models/ApplicationDocument");
const ApplicationReview = require("../models/ApplicationReview");
const AuditEvent = require("../models/AuditEvent");

async function reviewDocument({
  applicationId,
  documentId,
  actor,
  decision,
  reason,
}) {
  if (!actor || !actor._id || !["operator", "admin"].includes(actor.role)) {
    throw new Error("Only operators and admins can review documents.");
  }

  if (
    !mongoose.isValidObjectId(applicationId) ||
    !mongoose.isValidObjectId(documentId)
  ) {
    throw new Error("Invalid application or document ID.");
  }

  if (!["accepted", "rejected"].includes(decision)) {
    throw new Error("Decision must be accepted or rejected.");
  }

  if (!reason || !reason.trim()) {
    throw new Error("A review reason is required.");
  }

  const session = await mongoose.startSession();
  const correlationId = new mongoose.Types.ObjectId().toString();

  try {
    let reviewedDocument;

    await session.withTransaction(async () => {
      const application = await Application.findById(applicationId).session(session);

      if (!application) {
        throw new Error("Application not found.");
      }

      if (!["READY_FOR_REVIEW", "UNDER_REVIEW"].includes(application.status)) {
        throw new Error("Application is not currently available for document review.");
      }

      const document = await ApplicationDocument.findOne({
        _id: documentId,
        applicationId: application._id,
        isAccessible: true,
      }).session(session);

      if (!document) {
        throw new Error("Document not found or inaccessible.");
      }

      if (document.verificationStatus !== "pending") {
        throw new Error("Only pending documents can be reviewed.");
      }

      document.verificationStatus =
        decision === "accepted" ? "verified" : "rejected";

      document.rejectionReason =
        decision === "rejected" ? reason.trim() : null;

      await document.save({ session });

      await ApplicationReview.create(
        [{
          applicationId: application._id,
          reviewerId: actor._id,
          decision,
          reason: reason.trim(),
          checklistItemId: document._id,
        }],
        { session }
      );

      await AuditEvent.create(
        [{
          actorId: actor._id,
          actorRole: actor.role,
          action: "DOCUMENT_REVIEWED",
          resourceType: "ApplicationDocument",
          resourceId: document._id.toString(),
          outcome: "success",
          reason: reason.trim(),
          correlationId,
        }],
        { session }
      );

      reviewedDocument = document;
    });

    return {
      success: true,
      message: `Document ${decision} successfully.`,
      document: reviewedDocument,
    };
  } finally {
    await session.endSession();
  }
}

module.exports = { reviewDocument };
