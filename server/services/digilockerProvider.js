
class DigiLockerProvider {
  async connect() {
    throw new Error("connect() must be implemented by a provider.");
  }

  async getDocuments() {
    throw new Error("getDocuments() must be implemented by a provider.");
  }

  async disconnect() {
    throw new Error("disconnect() must be implemented by a provider.");
  }
}

module.exports = DigiLockerProvider;
