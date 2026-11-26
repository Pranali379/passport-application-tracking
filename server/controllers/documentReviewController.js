
const {
  reviewDocument,
} = require("../services/documentReviewService");

async function reviewApplicantDocument(req, res) {
  try {
    const { decision, reason } = req.body;

    const result = await reviewDocument({
      applicationId: req.params.id,
      documentId: req.params.documentId,
      actor: req.user,
      decision,
      reason,
    });

    return res.status(200).json(result);
  } catch (error) {
    return res.status(400).json({
      success: false,
      message: error.message,
    });
  }
}

module.exports = { reviewApplicantDocument };
