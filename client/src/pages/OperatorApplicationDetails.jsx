
import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import api from "../api/axios";

export default function OperatorApplicationDetails() {
  const { id } = useParams();

  const [application, setApplication] = useState(null);
  const [checklist, setChecklist] = useState([]);
  const [timeline, setTimeline] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [reviewReasons, setReviewReasons] = useState({});
  const [reviewingId, setReviewingId] = useState(null);
  const [message, setMessage] = useState("");

  useEffect(() => {
    fetchDetails();
  }, [id]);

  async function fetchDetails() {
    try {
      setLoading(true);
      setError("");

      const [applicationResponse, checklistResponse, timelineResponse] =
        await Promise.all([
          api.get(`/applications/operator/${id}`),
          api.get(`/applications/${id}/checklist`),
          api.get(`/applications/${id}/timeline`),
        ]);

      setApplication(applicationResponse.data.application);
      setChecklist(checklistResponse.data.checklist.checklist || []);
      setTimeline(timelineResponse.data.timeline || []);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Failed to load application details."
      );
    } finally {
      setLoading(false);
    }
  }

  async function reviewDocument(documentId, decision) {
    const reason = reviewReasons[documentId]?.trim();

    if (!reason) {
      setMessage("Please enter a review reason before submitting.");
      return;
    }

    try {
      setReviewingId(documentId);
      setMessage("");

      const response = await api.patch(
        `/applications/${id}/documents/${documentId}/review`,
        { decision, reason }
      );

      setMessage(
        response.data.message || "Document reviewed successfully."
      );

      setReviewReasons((previous) => ({
        ...previous,
        [documentId]: "",
      }));

      await fetchDetails();
    } catch (err) {
      setMessage(
        err.response?.data?.message || "Document review failed."
      );
    } finally {
      setReviewingId(null);
    }
  }

  const formatStatus = (status = "") =>
    status.replaceAll("_", " ");

  const statusClass = (status = "") =>
    status.toLowerCase().replaceAll("_", "-");

  const applicant = application?.applicantId;

  const verifiedCount = checklist.filter(
    (item) => item.status === "verified"
  ).length;

  const pendingCount = checklist.filter(
    (item) => item.status === "pending"
  ).length;

  const rejectedCount = checklist.filter(
    (item) => item.status === "rejected"
  ).length;

  if (loading) {
    return (
      <div className="operator-details-page">
        <div className="operator-details-loading">
          <div className="operator-details-spinner" />
          <h3>Loading application details</h3>
          <p>Retrieving applicant and document information...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="operator-details-page">
        <div className="operator-details-error">
          <h2>Unable to load application</h2>
          <p>{error}</p>
          <Link to="/operator" className="operator-details-back">
            Back to Operator Dashboard
          </Link>
        </div>
      </div>
    );
  }

  if (!application) {
    return (
      <div className="operator-details-page">
        <div className="operator-details-error">
          <h2>Application not found</h2>
          <Link to="/operator" className="operator-details-back">
            Back to Dashboard
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="operator-details-page">
      <header className="operator-details-topbar">
        <Link to="/operator" className="operator-details-brand">
          <span className="operator-details-brand-icon">P</span>
          <span>
            <strong>Passport Portal</strong>
            <small>Application Management System</small>
          </span>
        </Link>

        <Link to="/operator" className="operator-details-back">
          ← Back to Dashboard
        </Link>
      </header>

      <main className="operator-details-main">
        <section className="operator-details-heading">
          <div>
            <span className="operator-details-eyebrow">
              OPERATOR WORKSPACE / APPLICATION REVIEW
            </span>
            <h1>Application Review</h1>
            <p>
              Review applicant information, verify documents and monitor
              application progress.
            </p>
          </div>

          <div className="operator-details-heading-icon">▤</div>
        </section>

        {message && (
          <div className="operator-details-message" role="status">
            <span>i</span>
            <p>{message}</p>
            <button
              type="button"
              onClick={() => setMessage("")}
              aria-label="Dismiss message"
            >
              ×
            </button>
          </div>
        )}

        <section className="operator-details-banner">
          <div>
            <span>APPLICATION ID</span>
            <h2>{application._id}</h2>
            <p>
              {formatStatus(application.applicationType)}
              <span>•</span>
              {formatStatus(application.scenario)}
            </p>
          </div>

          <div className="operator-details-banner-status">
            <small>Current Application Status</small>
            <strong className={`operator-details-status ${statusClass(application.status)}`}>
              {formatStatus(application.status)}
            </strong>
          </div>
        </section>

        <section className="operator-details-stats">
          <article>
            <div className="operator-details-stat-icon blue">▤</div>
            <div>
              <span>Total Documents</span>
              <strong>{checklist.length}</strong>
            </div>
          </article>

          <article>
            <div className="operator-details-stat-icon green">✓</div>
            <div>
              <span>Verified</span>
              <strong>{verifiedCount}</strong>
            </div>
          </article>

          <article>
            <div className="operator-details-stat-icon orange">◷</div>
            <div>
              <span>Pending Review</span>
              <strong>{pendingCount}</strong>
            </div>
          </article>

          <article>
            <div className="operator-details-stat-icon red">!</div>
            <div>
              <span>Rejected</span>
              <strong>{rejectedCount}</strong>
            </div>
          </article>
        </section>

        <div className="operator-details-columns">
          <section className="operator-details-card">
            <div className="operator-details-section-heading">
              <div>
                <span>APPLICANT PROFILE</span>
                <h2>Applicant Information</h2>
              </div>
              <span className="operator-details-section-icon">♙</span>
            </div>

            <div className="operator-details-applicant">
              <div className="operator-details-applicant-avatar">
                {(applicant?.name || "A").charAt(0).toUpperCase()}
              </div>
              <div>
                <strong>{applicant?.name || "N/A"}</strong>
                <small>Passport Applicant</small>
              </div>
            </div>

            <div className="operator-details-info-row">
              <span>Full Name</span>
              <strong>{applicant?.name || "N/A"}</strong>
            </div>

            <div className="operator-details-info-row">
              <span>Email Address</span>
              <strong>{applicant?.email || "N/A"}</strong>
            </div>
          </section>

          <section className="operator-details-card">
            <div className="operator-details-section-heading">
              <div>
                <span>APPLICATION RECORD</span>
                <h2>Application Information</h2>
              </div>
              <span className="operator-details-section-icon">▣</span>
            </div>

            <div className="operator-details-info-row">
              <span>Application Type</span>
              <strong>{formatStatus(application.applicationType)}</strong>
            </div>

            <div className="operator-details-info-row">
              <span>Scenario</span>
              <strong>{formatStatus(application.scenario)}</strong>
            </div>

            <div className="operator-details-info-row">
              <span>Created On</span>
              <strong>
                {application.createdAt
                  ? new Date(application.createdAt).toLocaleString()
                  : "N/A"}
              </strong>
            </div>

            <div className="operator-details-info-row">
              <span>Application Status</span>
              <strong className={`operator-details-status ${statusClass(application.status)}`}>
                {formatStatus(application.status)}
              </strong>
            </div>
          </section>
        </div>

        <section className="operator-details-card operator-details-documents">
          <div className="operator-details-section-heading">
            <div>
              <span>DOCUMENT VERIFICATION</span>
              <h2>Document Checklist</h2>
              <p>
                Review each submitted document and provide a reason for
                your decision.
              </p>
            </div>
            <span className="operator-details-section-icon">▤</span>
          </div>

          {checklist.length === 0 ? (
            <div className="operator-details-empty">
              No document requirements found.
            </div>
          ) : (
            <div className="operator-details-document-list">
              {checklist.map((item) => (
                <article
                  className="operator-details-document"
                  key={item.requirementId}
                >
                  <div className="operator-details-document-top">
                    <div className="operator-details-document-icon">▧</div>

                    <div className="operator-details-document-title">
                      <h3>{item.label || item.documentType}</h3>
                      <p>{item.description || item.documentType}</p>
                    </div>

                    <span
                      className={`operator-details-status ${statusClass(item.status || "missing")}`}
                    >
                      {formatStatus(item.status || "missing")}
                    </span>
                  </div>

                  <div className="operator-details-document-meta">
                    <div>
                      <span>Document Type</span>
                      <strong>{formatStatus(item.documentType)}</strong>
                    </div>

                    <div>
                      <span>Source</span>
                      <strong>{formatStatus(item.source || "Not uploaded")}</strong>
                    </div>

                    <div>
                      <span>Document ID</span>
                      <strong>{item.documentId || "N/A"}</strong>
                    </div>
                  </div>

                  {item.rejectionReason && (
                    <div className="operator-details-rejection">
                      <strong>Previous Rejection Reason</strong>
                      <p>{item.rejectionReason}</p>
                    </div>
                  )}

                  {item.status === "pending" && item.documentId && (
                    <div className="operator-details-review">
                      <label htmlFor={`review-${item.documentId}`}>
                        Review Reason <span>*</span>
                      </label>

                      <textarea
                        id={`review-${item.documentId}`}
                        placeholder="Enter a clear reason for accepting or rejecting this document..."
                        value={reviewReasons[item.documentId] || ""}
                        onChange={(event) =>
                          setReviewReasons((previous) => ({
                            ...previous,
                            [item.documentId]: event.target.value,
                          }))
                        }
                        rows={3}
                        disabled={reviewingId === item.documentId}
                      />

                      <div className="operator-details-review-actions">
                        <button
                          className="operator-details-accept"
                          onClick={() =>
                            reviewDocument(item.documentId, "accepted")
                          }
                          disabled={reviewingId === item.documentId}
                        >
                          {reviewingId === item.documentId
                            ? "Processing..."
                            : "✓ Accept Document"}
                        </button>

                        <button
                          className="operator-details-reject"
                          onClick={() =>
                            reviewDocument(item.documentId, "rejected")
                          }
                          disabled={reviewingId === item.documentId}
                        >
                          {reviewingId === item.documentId
                            ? "Processing..."
                            : "✕ Reject Document"}
                        </button>
                      </div>
                    </div>
                  )}

                  {item.status === "pending" && !item.documentId && (
                    <p className="operator-details-no-file">
                      No uploaded document is available for review yet.
                    </p>
                  )}

                  {item.status === "verified" && (
                    <div className="operator-details-reviewed-note">
                      ✓ This document has been verified.
                    </div>
                  )}
                </article>
              ))}
            </div>
          )}
        </section>

        <section className="operator-details-card">
          <div className="operator-details-section-heading">
            <div>
              <span>APPLICATION ACTIVITY</span>
              <h2>Application Timeline</h2>
              <p>Review the history of application status changes.</p>
            </div>
            <span className="operator-details-section-icon">◷</span>
          </div>

          {timeline.length === 0 ? (
            <div className="operator-details-empty">
              No timeline events found.
            </div>
          ) : (
            <div className="operator-details-timeline">
              {timeline.map((event, index) => (
                <div
                  className="operator-details-timeline-item"
                  key={event._id || index}
                >
                  <div className="operator-details-timeline-marker">
                    <span />
                  </div>

                  <div className="operator-details-timeline-content">
                    <strong>
                      {formatStatus(event.previousStatus) || "START"}
                      {" → "}
                      {formatStatus(event.newStatus)}
                    </strong>

                    <p>{event.reason || "Status updated"}</p>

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

        <footer className="operator-details-footer">
          <strong>Passport Portal</strong>
          <p>
            Academic demonstration project. Not an official Passport Seva service.
          </p>
        </footer>
      </main>
    </div>
  );
}
