
const Application = require("../models/Application");
const DocumentRequirement = require("../models/DocumentRequirement");
const ApplicationDocument = require("../models/ApplicationDocument");

async function getApplicationChecklist(applicationId, userId, role) {
  const application = await Application.findById(applicationId);

  if (!application) {
    throw new Error("Application not found.");
  }

  // Applicants can only view their own checklist.
  if (
    role === "applicant" &&
    application.applicantId.toString() !== userId.toString()
  ) {
    throw new Error("You are not authorized to view this checklist.");
  }

  const requirements = await DocumentRequirement.find({
    applicationType: application.applicationType,
    scenario: application.scenario,
    isActive: true,
  }).lean();

  const documents = await ApplicationDocument.find({
    applicationId: application._id,
    isAccessible: true,
  }).lean();

  const checklist = requirements.map((requirement) => {
    const document = documents.find(
      (item) => item.requirementId.toString() === requirement._id.toString()
    );

    return {
      requirementId: requirement._id,
      documentType: requirement.documentType,
      label: requirement.label,
      description: requirement.description,
      isRequired: requirement.isRequired,
      status: document ? document.verificationStatus : "missing",
      source: document?.source || null,
      documentId: document?._id || null,
      rejectionReason: document?.rejectionReason || null,
    };
  });

  const requiredDocuments = checklist.filter((item) => item.isRequired);

  const allRequiredVerified =
    requiredDocuments.length > 0 &&
    requiredDocuments.every((item) => item.status === "verified");

  return {
    applicationId: application._id,
    applicationStatus: application.status,
    checklist,
    summary: {
      total: checklist.length,
      missing: checklist.filter((item) => item.status === "missing").length,
      pending: checklist.filter((item) => item.status === "pending").length,
      verified: checklist.filter((item) => item.status === "verified").length,
      rejected: checklist.filter((item) => item.status === "rejected").length,
      allRequiredVerified,
    },
  };
}

module.exports = { getApplicationChecklist };
