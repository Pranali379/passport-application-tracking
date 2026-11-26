
const express = require("express");
const router = express.Router();

const {
  createApplication,
  getMyApplications,
  getApplicationById,
  getAllApplications,
  getOperatorApplicationById,
  updateApplicationStatus,
} = require("../controllers/applicationController");

const { protect, authorize } = require("../middleware/authMiddleware");

const { getChecklist } = require("../controllers/checklistController");
const {
  giveConsent,
  revokeConsent,
} = require("../controllers/consentController");

const {
  connectDigiLocker,
  listDigiLockerDocuments,
  linkDocument,
} = require("../controllers/digilockerController");

const {
  getApplicationTimeline,
} = require("../controllers/timelineController");

const {
  reviewApplicantDocument,
} = require("../controllers/documentReviewController");

const { uploadDocument } = require("../controllers/documentUploadController");

router.use(protect);


router.post("/", createApplication);
router.get("/", getMyApplications);
router.get(
  "/operator/all",
  authorize("operator", "admin"),
  getAllApplications
);

router.get(
  "/operator/:id",
  authorize("operator", "admin"),
  getOperatorApplicationById
);
router.get(
  "/operator/all",
  authorize("operator", "admin"),
  getAllApplications
);
router.get("/:id", getApplicationById);
router.get("/:id/checklist", getChecklist);
router.post("/:id/status-transitions", updateApplicationStatus);
router.post("/:id/consent", giveConsent);
router.post("/:id/consent/:consentId/withdraw", revokeConsent);
router.post("/:id/digilocker/connect", connectDigiLocker);
router.get("/:id/digilocker/documents", listDigiLockerDocuments);
router.post("/:id/documents/link", linkDocument);
router.get("/:id/timeline", getApplicationTimeline);
router.patch(
  "/:id/documents/:documentId/review",
  authorize("operator", "admin"),
  reviewApplicantDocument
);
router.post("/:id/documents/upload", uploadDocument);

module.exports = router;
