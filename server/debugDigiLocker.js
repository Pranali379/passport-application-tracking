
require("dotenv").config();
const mongoose = require("mongoose");

const ConsentRecord = require("./models/ConsentRecord");
const DigiLockerConnection = require("./models/DigiLockerConnection");
const ApplicationDocument = require("./models/ApplicationDocument");
const DocumentRequirement = require("./models/DocumentRequirement");

async function debug() {
  await mongoose.connect(process.env.MONGO_URI);

  const applicationId = "6b0678617e63ea2977871a9c";

  // 1. Check latest consent
  const consent = await ConsentRecord.findOne({
    applicationId,
    purpose: "digilocker_document_access",
  })
    .sort({ createdAt: -1 })
    .select("_id userId applicationId status scopes");

  console.log("\n--- LATEST CONSENT ---");
  console.log(consent);

  // 2. Check DigiLocker connection
  if (consent) {
    const connection = await DigiLockerConnection.findOne({
      applicationId,
      userId: consent.userId,
      consentRecordId: consent._id,
      status: "connected",
    }).select("_id userId applicationId consentRecordId status");

    console.log("\n--- MATCHING CONNECTION ---");
    console.log(connection);
  }

  // 3. Check linked application documents
  const documents = await ApplicationDocument.find({
    applicationId,
  }).lean();

  console.log("\n--- LINKED APPLICATION DOCUMENTS ---");
  console.log(JSON.stringify(documents, null, 2));

  // 4. Check matching document requirements
  const requirementIds = documents
    .map((doc) => doc.requirementId)
    .filter(Boolean);

  const requirements = await DocumentRequirement.find({
    _id: { $in: requirementIds },
  }).lean();

  console.log("\n--- MATCHING DOCUMENT REQUIREMENTS ---");
  console.log(JSON.stringify(requirements, null, 2));

  // 5. Show document and requirement mapping
  console.log("\n--- DOCUMENT STATUS MAPPING ---");

  documents.forEach((doc) => {
    const requirement = requirements.find(
      (req) => req._id.toString() === doc.requirementId?.toString()
    );

    console.log({
      documentId: doc._id,
      documentType: doc.documentType,
      requirementId: doc.requirementId,
      requirementLabel: requirement?.label || "NO MATCH FOUND",
      verificationStatus: doc.verificationStatus,
      source: doc.source,
      isAccessible: doc.isAccessible,
    });
  });

  await mongoose.disconnect();
}

debug().catch(async (error) => {
  console.error(error);
  await mongoose.disconnect();
  process.exit(1);
});
