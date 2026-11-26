
import { useEffect, useMemo, useState } from "react";
import axios from "axios";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function OperatorDashboard() {
  const { logout } = useAuth();

  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  useEffect(() => {
    async function fetchApplications() {
      const token = sessionStorage.getItem("token");

      if (!token) {
        setError("Authentication token not found. Please log in again.");
        setLoading(false);
        return;
      }

      try {
        const response = await axios.get(
          "http://localhost:5000/api/applications/operator/all",
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        setApplications(response.data.applications || []);
      } catch (err) {
        setError(
          err.response?.data?.message ||
            "Failed to load applications."
        );
      } finally {
        setLoading(false);
      }
    }

    fetchApplications();
  }, []);

  const filteredApplications = useMemo(() => {
    return applications.filter((app) => {
      const applicantName = app.applicantId?.name || "";
      const email = app.applicantId?.email || "";
      const applicationId = app._id || "";
      const status = app.status || "";

      const searchText = search.toLowerCase();

      const matchesSearch =
        applicantName.toLowerCase().includes(searchText) ||
        email.toLowerCase().includes(searchText) ||
        applicationId.toLowerCase().includes(searchText);

      const matchesStatus =
        statusFilter === "all" || status === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [applications, search, statusFilter]);

  const getCount = (status) =>
    applications.filter((app) => app.status === status).length;

  const formatStatus = (status = "") =>
    status.replaceAll("_", " ");

  const getStatusClass = (status = "") =>
    status.toLowerCase().replaceAll("_", "-");

  const formatDate = (date) =>
    date ? new Date(date).toLocaleDateString() : "N/A";

  if (loading) {
    return (
      <div className="operator-dashboard-page">
        <div className="operator-loading">
          <div className="operator-spinner" />
          <h3>Loading operator dashboard</h3>
          <p>Retrieving passport applications...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="operator-dashboard-page">
      <aside className="operator-sidebar">
        <div className="operator-brand">
          <span className="operator-brand-icon">P</span>
          <div>
            <strong>Passport Portal</strong>
            <small>Management System</small>
          </div>
        </div>

        <div className="operator-sidebar-label">WORKSPACE</div>

        <nav className="operator-navigation">
          <a href="#overview" className="operator-nav-item active">
            <span>▦</span>
            Dashboard
          </a>

          <a href="#applications" className="operator-nav-item">
            <span>▤</span>
            All Applications
          </a>
        </nav>

        <div className="operator-sidebar-bottom">
          <div className="operator-profile">
            <div className="operator-avatar">O</div>
            <div>
              <strong>Operator</strong>
              <small>Application Reviewer</small>
            </div>
          </div>

          <button className="operator-logout" onClick={logout}>
            <span>↪</span> Logout
          </button>
        </div>
      </aside>

      <main className="operator-main">
        <header className="operator-topbar">
          <div>
            <span className="operator-topbar-label">WORKSPACE / OVERVIEW</span>
            <h2>Operator Dashboard</h2>
          </div>

          <div className="operator-topbar-right">
            <span className="operator-role-tag">Operator Account</span>
            <div className="operator-top-avatar">O</div>
          </div>
        </header>

        <div className="operator-content">
          <section className="operator-welcome" id="overview">
            <div>
              <span>APPLICATION MANAGEMENT</span>
              <h1>Welcome, Operator!</h1>
              <p>
                Monitor passport applications and review applicant
                submissions from one place.
              </p>
            </div>

            <div className="operator-welcome-icon">▣</div>
          </section>

          {error && (
            <div className="operator-error">
              <strong>Unable to load applications</strong>
              <p>{error}</p>
            </div>
          )}

          <section className="operator-stats">
            <article className="operator-stat-card">
              <div className="operator-stat-icon blue">▤</div>
              <div>
                <span>Total Applications</span>
                <strong>{applications.length}</strong>
              </div>
            </article>

            <article className="operator-stat-card">
              <div className="operator-stat-icon orange">◷</div>
              <div>
                <span>Under Review</span>
                <strong>{getCount("UNDER_REVIEW")}</strong>
              </div>
            </article>

            <article className="operator-stat-card">
              <div className="operator-stat-icon green">✓</div>
              <div>
                <span>Simulated Submissions</span>
                <strong>{getCount("SUBMITTED_SIMULATED")}</strong>
              </div>
            </article>

            <article className="operator-stat-card">
              <div className="operator-stat-icon red">!</div>
              <div>
                <span>Corrections Required</span>
                <strong>{getCount("CORRECTION_REQUIRED")}</strong>
              </div>
            </article>
          </section>

          <section className="operator-applications-card" id="applications">
            <div className="operator-applications-heading">
              <div>
                <span>APPLICATION RECORDS</span>
                <h2>All Passport Applications</h2>
                <p>View applicant details and manage application reviews.</p>
              </div>

              <span className="operator-total-badge">
                {applications.length} Records
              </span>
            </div>

            <div className="operator-filters">
              <div className="operator-search">
                <span>⌕</span>
                <input
                  type="text"
                  placeholder="Search by applicant, email or ID..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </div>

              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
              >
                <option value="all">All Statuses</option>
                <option value="DRAFT">Draft</option>
                <option value="DOCUMENTS_PENDING">Documents Pending</option>
                <option value="READY_FOR_REVIEW">Ready for Review</option>
                <option value="UNDER_REVIEW">Under Review</option>
                <option value="CORRECTION_REQUIRED">Correction Required</option>
                <option value="SUBMITTED_SIMULATED">Submitted (Simulated)</option>
              </select>
            </div>

            {!error && filteredApplications.length === 0 && (
              <div className="operator-empty">
                <div>▤</div>
                <h3>No applications found</h3>
                <p>
                  {applications.length === 0
                    ? "There are no passport applications available yet."
                    : "Try changing your search or status filter."}
                </p>
              </div>
            )}

            {filteredApplications.length > 0 && (
              <>
                <div className="operator-table-wrapper">
                  <table className="operator-table">
                    <thead>
                      <tr>
                        <th>APPLICANT</th>
                        <th>APPLICATION TYPE</th>
                        <th>SCENARIO</th>
                        <th>STATUS</th>
                        <th>CREATED</th>
                        <th>ACTION</th>
                      </tr>
                    </thead>

                    <tbody>
                      {filteredApplications.map((app) => (
                        <tr key={app._id}>
                          <td>
                            <div className="operator-applicant-cell">
                              <div className="operator-applicant-avatar">
                                {(app.applicantId?.name || "A")
                                  .charAt(0)
                                  .toUpperCase()}
                              </div>

                              <div>
                                <strong>
                                  {app.applicantId?.name || "Unknown Applicant"}
                                </strong>
                                <small>
                                  {app.applicantId?.email || "No email available"}
                                </small>
                              </div>
                            </div>
                          </td>

                          <td>
                            <strong className="operator-table-text">
                              {app.applicationType === "fresh"
                                ? "Fresh Passport"
                                : "Passport Reissue"}
                            </strong>
                            <small className="operator-id-text">
                              ID: {app._id}
                            </small>
                          </td>

                          <td>
                            <span className="operator-scenario">
                              {formatStatus(app.scenario)}
                            </span>
                          </td>

                          <td>
                            <span
                              className={`operator-status ${getStatusClass(
                                app.status
                              )}`}
                            >
                              {formatStatus(app.status)}
                            </span>
                          </td>

                          <td className="operator-date">
                            {formatDate(app.createdAt)}
                          </td>

                          <td>
                            <Link
                              to={`/operator/applications/${app._id}`}
                              className="operator-view-button"
                            >
                              View Details →
                            </Link>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <div className="operator-mobile-list">
                  {filteredApplications.map((app) => (
                    <article className="operator-mobile-card" key={app._id}>
                      <div className="operator-mobile-card-top">
                        <strong>
                          {app.applicantId?.name || "Unknown Applicant"}
                        </strong>
                        <span className={`operator-status ${getStatusClass(app.status)}`}>
                          {formatStatus(app.status)}
                        </span>
                      </div>

                      <p>{app.applicantId?.email || "No email available"}</p>
                      <small>
                        {app.applicationType === "fresh"
                          ? "Fresh Passport"
                          : "Passport Reissue"}{" "}
                        · {formatStatus(app.scenario)}
                      </small>
                      <small className="operator-id-text">
                        ID: {app._id}
                      </small>

                      <Link
                        to={`/operator/applications/${app._id}`}
                        className="operator-view-button"
                      >
                        View Details →
                      </Link>
                    </article>
                  ))}
                </div>
              </>
            )}

            <div className="operator-table-footer">
              Showing {filteredApplications.length} of {applications.length} applications
            </div>
          </section>

          <footer className="operator-footer">
            <strong>Passport Portal</strong>
            <p>
              Academic demonstration project. Not an official Passport Seva service.
            </p>
          </footer>
        </div>
      </main>
    </div>
  );
}
