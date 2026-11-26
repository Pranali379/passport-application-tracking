
import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import api from "../api/axios";
import DocumentUpload from "../components/DocumentUpload";

export default function ApplicationDetails() {
  const { id } = useParams();

  const [application, setApplication] = useState(null);
  const [checklist, setChecklist] = useState(null);
  const [timeline, setTimeline] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [consentId, setConsentId] = useState("");
  const [connection, setConnection] = useState(null);
  const [digilockerDocuments, setDigilockerDocuments] = useState([]);
  const [digiMessage, setDigiMessage] = useState("");
  const [digiLoading, setDigiLoading] = useState(false);

  useEffect(() => {
    const fetchDetails = async () => {
      try {
        setLoading(true);
        setError("");

        const [appResponse, checklistResponse, timelineResponse] =
          await Promise.all([
            api.get(`/applications/${id}`),
            api.get(`/applications/${id}/checklist`),
            api.get(`/applications/${id}/timeline`),
          ]);

        setApplication(appResponse.data.application || appResponse.data);
        setChecklist(
          checklistResponse.data.checklist || checklistResponse.data
        );
        setTimeline(timelineResponse.data.timeline || []);
      } catch (err) {
        setError(
          err.response?.data?.message ||
            "Unable to load application details."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchDetails();
  }, [id]);

  const grantDigiLockerConsent = async () => {
    setDigiLoading(true);
    setDigiMessage("");

    try {
      const response = await api.post(`/applications/${id}/consent`, {
        purpose: "digilocker_document_access",
        scopes: ["document_read"],
      });

      setConsentId(
        response.data.consent?._id ||
          response.data.consentId ||
          ""
      );
      setDigiMessage("Consent granted successfully.");
    } catch (err) {
      setDigiMessage(
        err.response?.data?.message || "Unable to grant consent."
      );
    } finally {
      setDigiLoading(false);
    }
  };

  const connectDigiLocker = async () => {
    setDigiLoading(true);
    setDigiMessage("");

    try {
      const response = await api.post(
        `/applications/${id}/digilocker/connect`
      );

      const connectionData =
        response.data.connection || response.data;

      setConnection(connectionData);
      setDigiMessage(
        "Connection initiated. Complete the simulated callback next."
      );
    } catch (err) {
      setDigiMessage(
        err.response?.data?.message || "Unable to connect."
      );
    } finally {
      setDigiLoading(false);
    }
  };

  const completeDigiLockerConnection = async () => {
    if (!connection?.connectionId && !connection?._id) {
      setDigiMessage("Connection ID not found. Please connect again.");
      return;
    }

    setDigiLoading(true);
    setDigiMessage("");

    try {
      await api.post("/integrations/digilocker/callback", {
        connectionId: connection.connectionId || connection._id,
        state: connection.state,
        eventId: crypto.randomUUID(),
      });

      setDigiMessage("DigiLocker connected successfully.");
    } catch (err) {
      setDigiMessage(
        err.response?.data?.message || "Connection callback failed."
      );
    } finally {
      setDigiLoading(false);
    }
  };

  const retrieveDigiLockerDocuments = async () => {
    setDigiLoading(true);
    setDigiMessage("");
    setDigilockerDocuments([]);

    try {
      const response = await api.get(
        `/applications/${id}/digilocker/documents`
      );

      const documents =
        response.data?.documents?.documents ?? [];

      setDigilockerDocuments(documents);
      setDigiMessage(
        `Successfully retrieved ${documents.length} DigiLocker documents.`
      );
    } catch (err) {
      setDigiMessage(
        err.response?.data?.message ||
          err.message ||
          "Unable to retrieve documents."
      );
    } finally {
      setDigiLoading(false);
    }
  };

  const linkDigiLockerDocument = async (providerReference) => {
    setDigiLoading(true);
    setDigiMessage("");

    try {
      await api.post(`/applications/${id}/documents/link`, {
        providerReference,
      });

      setDigiMessage(
        "Document linked successfully. Refresh to see its checklist status."
      );
    } catch (err) {
      setDigiMessage(
        err.response?.data?.message || "Unable to link document."
      );
    } finally {
      setDigiLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="application-details-page">
        <div className="details-loading">
          <div className="details-spinner" />
          <h3>Loading application details</h3>
          <p>Please wait while we retrieve your application.</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="application-details-page">
        <div className="details-error">
          <h2>Unable to load application</h2>
          <p>{error}</p>
          <Link to="/applicant" className="details-primary-link">
            Back to Dashboard
          </Link>
        </div>
      </div>
    );
  }

  if (!application) {
    return (
      <div className="application-details-page">
        <div className="details-error">
          <h2>Application not found</h2>
          <Link to="/applicant" className="details-primary-link">
            Back to Dashboard
          </Link>
        </div>
      </div>
    );
  }

  const items = checklist?.checklist || [];
  const summary = checklist?.summary || {};

  const formatStatus = (status = "") =>
    status.replaceAll("_", " ");

  const statusClass = (status = "") =>
    status.toLowerCase().replaceAll("_", "-");

  return (
    <div className="application-details-page">
      <header className="details-topbar">
        <Link to="/applicant" className="details-brand">
          <span className="details-brand-icon">P</span>
          <span>
            <strong>Passport Portal</strong>
            <small>Application Tracking System</small>
          </span>
        </Link>

        <Link to="/applicant" className="details-back-link">
          <span>←</span> Back to Dashboard
        </Link>
      </header>

      <main className="details-main">
        <section className="details-heading">
          <div>
            <span className="details-eyebrow">APPLICANT PORTAL</span>
            <h1>Application Details</h1>
            <p>
              Track your passport application, manage documents and view
              every status update.
            </p>
          </div>

          <div className="details-heading-icon">▤</div>
        </section>

        <section className="details-application-banner">
          <div>
            <span className="details-banner-label">APPLICATION ID</span>
            <h2>{application._id}</h2>
            <p>
              {formatStatus(application.applicationType)} Application
              <span className="details-banner-dot">•</span>
              {formatStatus(application.scenario)}
            </p>
          </div>

          <div className="details-banner-status">
            <span>Current Status</span>
            <strong className={`details-status ${statusClass(application.status)}`}>
              {formatStatus(application.status)}
            </strong>
          </div>
        </section>

        <section className="details-info-grid">
          <article className="details-info-card">
            <span className="details-info-icon">▣</span>
            <div>
              <small>Application Type</small>
              <strong>{formatStatus(application.applicationType)}</strong>
            </div>
          </article>

          <article className="details-info-card">
            <span className="details-info-icon">◈</span>
            <div>
              <small>Application Scenario</small>
              <strong>{formatStatus(application.scenario)}</strong>
            </div>
          </article>

          <article className="details-info-card">
            <span className="details-info-icon">✓</span>
            <div>
              <small>Verified Documents</small>
              <strong>{summary.verified ?? 0}</strong>
            </div>
          </article>
        </section>

        <section className="details-card">
          <div className="details-section-heading">
            <div>
              <span className="details-section-kicker">DOCUMENT MANAGEMENT</span>
              <h2>Document Checklist</h2>
              <p>Upload and monitor the documents required for your application.</p>
            </div>
            <span className="details-section-icon">▤</span>
          </div>

          <div className="details-checklist-summary">
            <div>
              <strong>{summary.total ?? items.length}</strong>
              <span>Total Documents</span>
            </div>
            <div>
              <strong>{summary.verified ?? 0}</strong>
              <span>Verified</span>
            </div>
            <div>
              <strong>{summary.pending ?? 0}</strong>
              <span>Pending</span>
            </div>
            <div>
              <strong>{summary.missing ?? 0}</strong>
              <span>Missing</span>
            </div>
          </div>

          {items.length === 0 ? (
            <div className="details-empty">
              No checklist items available.
            </div>
          ) : (
            <div className="details-checklist">
              {items.map((item) => (
                <div className="details-checklist-item" key={item.requirementId}>
                  <div className="details-document-symbol">▧</div>

                  <div className="details-document-info">
                    <strong>{item.label || item.documentType}</strong>
                    <p>{item.description || item.documentType}</p>

                    {item.status === "rejected" && item.rejectionReason && (
                      <p className="details-rejection">
                        Reason: {item.rejectionReason}
                      </p>
                    )}
                  </div>

                  <div className="details-document-actions">
                    <span
                      className={`details-status ${statusClass(item.status || "missing")}`}
                    >
                      {formatStatus(item.status || "missing")}
                    </span>

                    {(item.status === "missing" ||
                      item.status === "rejected") && (
                      <DocumentUpload
                        applicationId={id}
                        documentType={item.documentType}
                        onUploaded={() => window.location.reload()}
                      />
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="details-card details-digilocker-card">
          <div className="details-section-heading">
            <div>
              <span className="details-section-kicker">DIGITAL DOCUMENT SERVICE</span>
              <h2>DigiLocker Integration</h2>
              <p>
                Connect to the simulated provider to retrieve and link
                synthetic documents.
              </p>
            </div>
            <span className="details-section-icon">☁</span>
          </div>

          <div className="details-digi-notice">
            <span>i</span>
            <p>
              This is a demonstration integration. It does not connect to a
              real DigiLocker account.
            </p>
          </div>

          <div className="details-digi-steps">
            <div className="details-digi-step">
              <span className={consentId ? "step-complete" : ""}>1</span>
              <div>
                <strong>Grant Consent</strong>
                <small>Authorize document access</small>
              </div>
            </div>

            <div className="details-digi-step">
              <span className={connection ? "step-complete" : ""}>2</span>
              <div>
                <strong>Connect Account</strong>
                <small>Start simulated connection</small>
              </div>
            </div>

            <div className="details-digi-step">
              <span>3</span>
              <div>
                <strong>Retrieve Documents</strong>
                <small>View available documents</small>
              </div>
            </div>
          </div>

          <div className="details-digi-buttons">
            <button
              className="details-button details-button-primary"
              onClick={grantDigiLockerConsent}
              disabled={digiLoading}
            >
              {consentId ? "Consent Granted ✓" : "1. Grant Consent"}
            </button>

            <button
              className="details-button details-button-secondary"
              onClick={connectDigiLocker}
              disabled={digiLoading || !consentId}
            >
              2. Connect DigiLocker
            </button>

            <button
              className="details-button details-button-secondary"
              onClick={completeDigiLockerConnection}
              disabled={digiLoading || !connection}
            >
              3. Complete Connection
            </button>

            <button
              className="details-button details-button-outline"
              onClick={retrieveDigiLockerDocuments}
              disabled={digiLoading}
            >
              Retrieve Documents
            </button>
          </div>

          {digiLoading && (
            <p className="details-digi-message">Processing request...</p>
          )}

          {digiMessage && (
            <div className="details-digi-message">
              {digiMessage}
            </div>
          )}

          {digilockerDocuments.length > 0 && (
            <div className="details-retrieved-documents">
              <h3>Available DigiLocker Documents</h3>

              {digilockerDocuments.map((doc) => (
                <div className="details-checklist-item" key={doc.providerReference}>
                  <div className="details-document-symbol">▧</div>

                  <div className="details-document-info">
                    <strong>{formatStatus(doc.documentType)}</strong>
                    <p>{doc.documentName}</p>
                  </div>

                  <button
                    className="details-button details-button-primary"
                    onClick={() =>
                      linkDigiLockerDocument(doc.providerReference)
                    }
                    disabled={digiLoading}
                  >
                    Link Document
                  </button>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="details-card">
          <div className="details-section-heading">
            <div>
              <span className="details-section-kicker">APPLICATION ACTIVITY</span>
              <h2>Application Timeline</h2>
              <p>Follow the progress and status changes of your application.</p>
            </div>
            <span className="details-section-icon">◷</span>
          </div>

          {timeline.length === 0 ? (
            <div className="details-empty">
              No status updates available yet.
            </div>
          ) : (
            <div className="details-timeline">
              {timeline.map((event, index) => (
                <div
                  className="details-timeline-item"
                  key={event._id || index}
                >
                  <div className="details-timeline-marker">
                    <span />
                  </div>

                  <div className="details-timeline-content">
                    <strong>
                      {formatStatus(event.previousStatus) || "Created"}
                      {" → "}
                      {formatStatus(event.newStatus)}
                    </strong>

                    {event.reason && <p>{event.reason}</p>}

                    <small>
                      {event.changedAt
                        ? new Date(event.changedAt).toLocaleString()
                        : ""}
                    </small>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        <footer className="details-footer">
          <strong>Passport Portal</strong>
          <p>
            Academic demonstration project. This is not an official
            Passport Seva service.
          </p>
        </footer>
      </main>
    </div>
  );
}
