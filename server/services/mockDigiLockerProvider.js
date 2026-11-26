
const DigiLockerProvider = require("./digilockerProvider");

class MockDigiLockerProvider extends DigiLockerProvider {
  async connect() {
    return {
      success: true,
      provider: "mock_digilocker",
      message: "Simulated DigiLocker connection successful.",
      subjectReference: "MOCK-USER-001",
    };
  }

  async getDocuments() {
    return [
      {
        documentType: "identity_proof",
        documentName: "Sample Identity Proof",
        providerReference: "MOCK-DOC-001",
        mimeType: "application/pdf",
      },
      {
        documentType: "address_proof",
        documentName: "Sample Address Proof",
        providerReference: "MOCK-DOC-002",
        mimeType: "application/pdf",
      },
      {
        documentType: "date_of_birth_proof",
        documentName: "Sample Date of Birth Proof",
        providerReference: "MOCK-DOC-003",
        mimeType: "application/pdf",
      },
    ];
  }

  async disconnect() {
    return {
      success: true,
      message: "Simulated DigiLocker connection disconnected.",
    };
  }
}

module.exports = MockDigiLockerProvider;
