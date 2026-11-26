
const Application = require("../models/Application");
const ApplicantProfile = require("../models/ApplicantProfile");
const { transitionApplication } = require("../services/applicationTransitionService");

async function createApplication(req, res) {
  try {
    const { applicationType, scenario } = req.body;

    if (!["fresh", "reissue"].includes(applicationType)) {
      return res.status(400).json({
        success: false,
        message: "Application type must be fresh or reissue.",
      });
    }

    const validScenarios = ["standard", "lost", "damaged", "expired"];

    if (!validScenarios.includes(scenario || "standard")) {
      return res.status(400).json({
        success: false,
        message: "Invalid application scenario.",
      });
    }

    const application = await Application.create({
      applicantId: req.user._id,
      applicationType,
      scenario: scenario || "standard",
      status: "DRAFT",
    });

    return res.status(201).json({
      success: true,
      message: "Passport application created successfully.",
      application,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to create application.",
    });
  }
}

async function getMyApplications(req, res) {
  try {
    const applications = await Application.find({
      applicantId: req.user._id,
    }).sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: applications.length,
      applications,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to fetch applications.",
    });
  }
}

async function getApplicationById(req, res) {
  try {
    const application = await Application.findOne({
      _id: req.params.id,
      applicantId: req.user._id,
    });

    if (!application) {
      return res.status(404).json({
        success: false,
        message: "Application not found.",
      });
    }

    return res.status(200).json({
      success: true,
      application,
    });
  } catch (error) {
    return res.status(400).json({
      success: false,
      message: "Invalid application ID or request.",
    });
  }
}


async function getAllApplications(req, res) {
  try {
    const applications = await Application.find()
      .populate("applicantId", "name email")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: applications.length,
      applications,
    });
  } catch (error) {
    console.error("Get all applications error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch applications.",
    });
  }
}

async function getOperatorApplicationById(req, res) {
  try {
    const application = await Application.findById(req.params.id)
      .populate("applicantId", "name email");

    if (!application) {
      return res.status(404).json({
        success: false,
        message: "Application not found.",
      });
    }

    return res.status(200).json({
      success: true,
      application,
    });
  } catch (error) {
    console.error("Get operator application error:", error);

    return res.status(400).json({
      success: false,
      message: "Invalid application ID or request.",
    });
  }
}

async function updateApplicationStatus(req, res) {
  try {
    const { nextStatus, reason } = req.body;

    const result = await transitionApplication({
      applicationId: req.params.id,
      actor: req.user,
      nextStatus,
      reason,
    });

    return res.status(200).json(result);
  } catch (error) {
    const statusCode = error.message.includes("not found") ? 404
      : error.message.includes("not authorized") ? 403
      : 400;

    return res.status(statusCode).json({
      success: false,
      message: error.message,
    });
  }
}

module.exports = {
  createApplication,
  getMyApplications,
  getAllApplications,
  getApplicationById,
  getOperatorApplicationById,
  updateApplicationStatus,
};