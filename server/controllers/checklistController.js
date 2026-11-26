
const { getApplicationChecklist } = require("../services/checklistService");

async function getChecklist(req, res) {
  try {
    const result = await getApplicationChecklist(
      req.params.id,
      req.user._id,
      req.user.role
    );

    return res.status(200).json({
      success: true,
      checklist: result,
    });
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

module.exports = { getChecklist };
