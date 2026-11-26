
require("dotenv").config();

const mongoose = require("mongoose");

const User = require("./models/User");
const Application = require("./models/Application");
const DocumentRequirement = require("./models/DocumentRequirement");
const ApplicationDocument = require("./models/ApplicationDocument");

const {
  getApplicationChecklist,
} = require("./services/checklistService");

async function testChecklist() {
  let testUser;
  let testApplication;

  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("Connected to MongoDB Atlas.");

    testUser = await User.create({
      name: "Checklist Test Applicant",
      email: `checklist-${Date.now()}@example.com`,
      passwordHash: "temporary-test-hash",
      role: "applicant",
    });

    testApplication = await Application.create({
      applicantId: testUser._id,
      applicationType: "fresh",
      scenario: "standard",
      status: "DOCUMENTS_PENDING",
    });

    const requirements = await DocumentRequirement.find({
      applicationType: "fresh",
      scenario: "standard",
      isActive: true,
    });

    // Add one temporary document in pending state.
    const testDocument = await ApplicationDocument.create({
      applicationId: testApplication._id,
      requirementId: requirements[0]._id,
      documentType: requirements[0].documentType,
      source: "upload",
      verificationStatus: "pending",
      metadata: {
        fileName: "sample-test-document.pdf",
        mimeType: "application/pdf",
        fileSize: 1024,
      },
    });

    const result = await getApplicationChecklist(
      testApplication._id,
      testUser._id,
      testUser.role
    );

    console.log("Total requirements:", result.summary.total);
    console.log("Missing:", result.summary.missing);
    console.log("Pending:", result.summary.pending);
    console.log("Verified:", result.summary.verified);
    console.log("Rejected:", result.summary.rejected);

    if (
      result.summary.total !== requirements.length ||
      result.summary.pending !== 1 ||
      result.summary.missing !== requirements.length - 1
    ) {
      throw new Error("Checklist verification failed.");
    }

    console.log("ALL CHECKLIST TESTS PASSED.");
  } catch (error) {
    console.error("TEST FAILED:", error.message);
  } finally {
    if (testApplication) {
      await ApplicationDocument.deleteMany({
        applicationId: testApplication._id,
      });

      await Application.deleteOne({
        _id: testApplication._id,
      });
    }

    if (testUser) {
      await User.deleteOne({
        _id: testUser._id,
      });
    }

    console.log("Temporary test records cleaned up.");

    await mongoose.disconnect();
  }
}

testChecklist();
