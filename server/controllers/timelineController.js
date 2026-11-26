
const Application = require("../models/Application");
const StatusEvent = require("../models/StatusEvent");

async function getApplicationTimeline(req, res) {
  try {
    const application = await Application.findById(req.params.id);

    if (!application) {
      return res.status(404).json({
        success: false,
        message: "Application not found.",
      });
    }

    if (
      req.user.role === "applicant" &&
      application.applicantId.toString() !== req.user._id.toString()
    ) {
      return res.status(403).json({
        success: false,
        message: "You are not authorized to view this timeline.",
      });
    }

    const timeline = await StatusEvent.find({
      applicationId: application._id,
    })
      .sort({ changedAt: 1 })
      .populate("actorId", "name role");

    return res.status(200).json({
      success: true,
      applicationId: application._id,
      currentStatus: application.status,
      count: timeline.length,
      timeline,
    });
  } catch (error) {
    console.error("Timeline error:", error);

    return res.status(400).json({
      success: false,
      message: "Unable to retrieve application timeline.",
    });
  }
}

module.exports = { getApplicationTimeline };
