
const mongoose = require("mongoose");
const crypto = require("crypto");

const Application = require("../models/Application");
const StatusEvent = require("../models/StatusEvent");
const AuditEvent = require("../models/AuditEvent");

const { canTransition } = require("./applicationStateMachine");
const { createNotification } = require("./notificationService");
const {
  getApplicationChecklist,
} = require("./checklistService");
async function transitionApplication({
  applicationId,
  actor,
  nextStatus,
  reason,
}) {
  const correlationId = crypto.randomUUID();

  if (!actor || !actor._id || !actor.role) {
    throw new Error("Valid actor information is required.");
  }

  if (!mongoose.isValidObjectId(applicationId)) {
    throw new Error("Invalid application ID.");
  }

  if (!reason || !reason.trim()) {
    throw new Error("A reason is required for every status transition.");
  }

  const session = await mongoose.startSession();

  try {
    let updatedApplication;
    let previousStatus;

    await session.withTransaction(async () => {
      const application = await Application.findById(applicationId).session(session);

      if (!application) {
        throw new Error("Application not found.");
      }

      if (
        actor.role === "applicant" &&
        application.applicantId.toString() !== actor._id.toString()
      ) {
        throw new Error("You are not authorized to access this application.");
      }

      previousStatus = application.status;

      if (!canTransition(previousStatus, nextStatus, actor.role)) {
        throw new Error(
          `Transition from ${previousStatus} to ${nextStatus} is not allowed for ${actor.role}.`
        );
      }
      // Required documents must be verified before simulated submission.
if (nextStatus === "SUBMITTED_SIMULATED") {
  const checklist = await getApplicationChecklist(
    applicationId,
    application.applicantId,
    "applicant"
  );

  if (!checklist.summary.allRequiredVerified) {
    throw new Error(
      "Application cannot be submitted until all required documents are verified."
    );
  }
}

      application.status = nextStatus;

      if (nextStatus === "CLOSED") {
        application.closedAt = new Date();
      }

      await application.save({ session });

      await StatusEvent.create(
        [{
          applicationId: application._id,
          previousStatus,
          newStatus: nextStatus,
          actorId: actor._id,
          actorRole: actor.role,
          reason: reason.trim(),
          correlationId,
        }],
        { session }
      );

      await AuditEvent.create(
        [{
          actorId: actor._id,
          actorRole: actor.role,
          action: "APPLICATION_STATUS_CHANGED",
          resourceType: "Application",
          resourceId: application._id.toString(),
          outcome: "success",
          reason: reason.trim(),
          correlationId,
        }],
        { session }
      );

      updatedApplication = application;
    });

    // Notify the applicant only after the transaction commits.
    try {
      await createNotification({
        recipientId: updatedApplication.applicantId,
        applicationId: updatedApplication._id,
        title: "Application status updated",
        message: `Your application status changed from ${previousStatus} to ${nextStatus}.`,
        type: "status_update",
      });
    } catch (notificationError) {
      console.error(
        "Failed to create status notification:",
        notificationError.message
      );
    }

    return {
      success: true,
      message: "Application status updated successfully.",
      application: updatedApplication,
      correlationId,
    };
  } catch (error) {
    try {
      await AuditEvent.create({
        actorId: actor._id,
        actorRole: actor.role,
        action: "APPLICATION_STATUS_CHANGE_ATTEMPT",
        resourceType: "Application",
        resourceId: applicationId,
        outcome: "failure",
        reason: error.message,
        correlationId,
      });
    } catch (auditError) {
      console.error("Failed to record audit event:", auditError.message);
    }

    throw error;
  } finally {
    await session.endSession();
  }
}

module.exports = { transitionApplication };
