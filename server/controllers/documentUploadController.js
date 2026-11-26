
const {
  uploadFallbackDocument,
} = require("../services/documentUploadService");

async function uploadDocument(req, res) {
  try {
    const {
      documentType,
      fileName,
      mimeType,
      fileSize,
    } = req.body;

    const result = await uploadFallbackDocument({
      applicationId: req.params.id,
      userId: req.user._id,
      documentType,
      fileName,
      mimeType,
      fileSize,
    });

    return res.status(201).json(result);
  } catch (error) {
    return res.status(400).json({
      success: false,
      message: error.message,
    });
  }
}

module.exports = { uploadDocument };
