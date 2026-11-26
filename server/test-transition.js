
require("dotenv").config();

const mongoose = require("mongoose");

const User = require("./models/User");
const Application = require("./models/Application");
const StatusEvent = require("./models/StatusEvent");
const AuditEvent = require("./models/AuditEvent");

const {
  transitionApplication,
} = require("./services/applicationTransitionService");

async function testTransition() {
  let testUser;
  let testApplication;

  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("Connected to MongoDB Atlas.");

    // Create a temporary applicant.
    testUser = await User.create({
      name: "Test Applicant",
      email: `test-${Date.now()}@example.com`,
      passwordHash: "temporary-test-hash",
      role: "applicant",
    });

    // Create a temporary draft application.
    testApplication = await Application.create({
      applicantId: testUser._id,
      applicationType: "fresh",
      scenario: "standard",
      status: "DRAFT",
    });

    console.log("Test application created.");

    // Perform a real database status transition.
    const result = await transitionApplication({
      applicationId: testApplication._id,
      actor: testUser,
      nextStatus: "DOCUMENTS_PENDING",
      reason: "Testing the application workflow.",
    });

    console.log("Transition result:", result.application.status);

    // Verify status history.
    const statusEvent = await StatusEvent.findOne({
      applicationId: testApplication._id,
    });

    console.log(
      "Status history:",
      statusEvent?.previousStatus,
      "->",
      statusEvent?.newStatus
    );

    // Verify audit record.
    const auditEvent = await AuditEvent.findOne({
      resourceId: testApplication._id.toString(),
      outcome: "success",
    });

    console.log("Audit record:", auditEvent?.action);

    if (
      result.application.status !== "DOCUMENTS_PENDING" ||
      !statusEvent ||
      !auditEvent
    ) {
      throw new Error("One or more transition checks failed.");
    }

    console.log("ALL DATABASE TRANSITION TESTS PASSED.");
  } catch (error) {
    console.error("TEST FAILED:", error.message);
  } finally {
    // Delete only records created by this test.
    if (testApplication) {
      await StatusEvent.deleteMany({
        applicationId: testApplication._id,
      });

      await AuditEvent.deleteMany({
        resourceId: testApplication._id.toString(),
      });

      await Application.deleteOne({ _id: testApplication._id });
    }

    if (testUser) {
      await User.deleteOne({ _id: testUser._id });
    }

    console.log("Temporary test records cleaned up.");

    await mongoose.disconnect();
  }
}

testTransition();
