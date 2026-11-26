
import { useState } from "react";
import api from "../api/axios";

export default function DocumentUpload({ applicationId, documentType, onUploaded }) {
  const [file, setFile] = useState(null);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const handleUpload = async (e) => {
    e.preventDefault();

    if (!file) {
      setMessage("Please select a file.");
      return;
    }

    setLoading(true);
    setMessage("");

    try {
      await api.post(`/applications/${applicationId}/documents/upload`, {
        documentType,
        fileName: file.name,
        mimeType: file.type,
        fileSize: file.size,
      });

      setMessage("Document submitted successfully.");
      setFile(null);

      if (onUploaded) onUploaded();
    } catch (error) {
      setMessage(
        error.response?.data?.message || "Document upload failed."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleUpload} className="upload-form">
      <input
        type="file"
        accept=".pdf,.jpg,.jpeg,.png"
        onChange={(e) => setFile(e.target.files[0] || null)}
      />

      <button type="submit" disabled={loading || !file}>
        {loading ? "Submitting..." : "Submit Document"}
      </button>

      {message && <p>{message}</p>}
    </form>
  );
}
