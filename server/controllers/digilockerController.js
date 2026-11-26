
const {
  startConnection,
  processCallback,
} = require("../services/digilockerConnectionService");

const {
  getDigiLockerDocuments,
} = require("../services/digilockerDocumentService");

const {
  linkDigiLockerDocument,
} = require("../services/documentLinkService");

async function connectDigiLocker(req, res) {
  try {
    const result = await startConnection({
      applicationId: req.params.id,
      userId: req.user._id,
    });

    return res.status(200).json({
      success: true,
      message: "Mock DigiLocker connection initiated.",
      connection: result,
    });
  } catch (error) {
    return res.status(400).json({
      success: false,
      message: error.message,
    });
  }
}

async function digiLockerCallback(req, res) {
  try {
    const { connectionId, state, eventId } = req.body;

    const result = await processCallback({
      connectionId,
      state,
      eventId,
    });

    return res.status(200).json(result);
  } catch (error) {
    return res.status(400).json({
      success: false,
      message: error.message,
    });
  }
}

async function listDigiLockerDocuments(req, res) {
  try {
    const result = await getDigiLockerDocuments({
      applicationId: req.params.id,
      userId: req.user._id,
    });

    return res.status(200).json({
      success: true,
      documents: result,
    });
  } catch (error) {
    return res.status(400).json({
      success: false,
      message: error.message,
    });
  }
}

async function linkDocument(req, res) {
  try {
    const result = await linkDigiLockerDocument({
      applicationId: req.params.id,
      userId: req.user._id,
      providerReference: req.body.providerReference,
    });

    return res.status(201).json(result);
  } catch (error) {
    return res.status(400).json({
      success: false,
      message: error.message,
    });
  }
}

module.exports = {
  connectDigiLocker,
  digiLockerCallback,
  listDigiLockerDocuments,
  linkDocument,
};
