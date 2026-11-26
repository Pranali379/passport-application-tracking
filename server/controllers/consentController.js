
const {
  grantConsent,
  withdrawConsent,
} = require("../services/consentService");

async function giveConsent(req, res) {
  try {
    const { purpose, scopes } = req.body;

    const result = await grantConsent({
      applicationId: req.params.id,
      userId: req.user._id,
      purpose,
      scopes,
    });

    return res.status(201).json({
      success: true,
      message: "Consent granted successfully.",
      consent: result,
    });
  } catch (error) {
    return res.status(400).json({
      success: false,
      message: error.message,
    });
  }
}

async function revokeConsent(req, res) {
  try {
    const result = await withdrawConsent({
      consentId: req.params.consentId,
      userId: req.user._id,
    });

    return res.status(200).json({
      success: true,
      message: "Consent withdrawn successfully.",
      result,
    });
  } catch (error) {
    return res.status(400).json({
      success: false,
      message: error.message,
    });
  }
}

module.exports = { giveConsent, revokeConsent };
