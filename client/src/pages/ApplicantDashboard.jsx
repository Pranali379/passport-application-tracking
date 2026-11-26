
import { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";
import { Link } from "react-router-dom";
import api from "../api/axios";

export default function ApplicantDashboard() {
  const { user, logout } = useAuth();

  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [creating, setCreating] = useState(false);

  const [applicationType, setApplicationType] = useState("fresh");
  const [scenario, setScenario] = useState("standard");

  const fetchApplications = async () => {
    try {
      const response = await api.get("/applications");
      setApplications(response.data.applications || []);
      setError("");
    } catch (err) {
      setError(err.response?.data?.message || "Unable to load applications.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchApplications();
  }, []);

  const createApplication = async (e) => {
    e.preventDefault();
    setCreating(true);
    setError("");

    try {
      await api.post("/applications", {
        applicationType,
        scenario,
      });

      await fetchApplications();
    } catch (err) {
      setError(err.response?.data?.message || "Application creation failed.");
    } finally {
      setCreating(false);
    }
  };

  const statusClass = (status = "") =>
    status.toLowerCase().replaceAll("_", "-");

  const completedApplications = applications.filter(
    (application) => application.status === "SUBMITTED_SIMULATED"
  ).length;

  const inProgressApplications = applications.length - completedApplications;

  const formatStatus = (status = "") =>
    status.replaceAll("_", " ");

  return (
    <div className="applicant-dashboard">

      {/* SIDEBAR */}
      <aside className="app-sidebar">
        <div className="sidebar-brand">
          <div className="sidebar-logo">✦</div>
          <div>
            <h2>Passport Portal</h2>
            <span>APPLICATION SYSTEM</span>
          </div>
        </div>

        <div className="sidebar-menu">
          <p className="sidebar-heading">MAIN MENU</p>

          <a href="#overview" className="sidebar-link active">
            <span>▦</span> Dashboard
          </a>

          <a href="#applications" className="sidebar-link">
            <span>▤</span> My Applications
          </a>

          <a href="#new-application" className="sidebar-link">
            <span>＋</span> New Application
          </a>
        </div>

        <div className="sidebar-bottom">
          <div className="sidebar-user">
            <div className="user-avatar">
              {user?.name?.charAt(0)?.toUpperCase() || "U"}
            </div>
            <div className="sidebar-user-info">
              <strong>{user?.name || "Applicant"}</strong>
              <span>Applicant</span>
            </div>
          </div>

          <button className="sidebar-logout" onClick={logout}>
            <span>↪</span> Logout
          </button>
        </div>
      </aside>

      {/* MAIN CONTENT */}
      <main className="app-main">

        {/* TOP HEADER */}
        <header className="app-topbar">
          <div>
            <p className="topbar-label">PORTAL / DASHBOARD</p>
            <h2>Applicant Dashboard</h2>
          </div>

          <div className="topbar-profile">
            <div className="topbar-avatar">
              {user?.name?.charAt(0)?.toUpperCase() || "U"}
            </div>
            <div>
              <strong>{user?.name || "Applicant"}</strong>
              <span>Applicant Account</span>
            </div>
          </div>
        </header>

        <div className="app-content" id="overview">

          {/* WELCOME BANNER */}
          <section className="app-welcome-banner">
            <div className="welcome-banner-content">
              <span className="welcome-label">YOUR PERSONAL WORKSPACE</span>

              <h1>
                Welcome back, {user?.name?.split(" ")[0] || "Applicant"}!
              </h1>

              <p>
                Your passport journey starts here. Manage your applications,
                upload documents and track your progress in one place.
              </p>

              <a href="#new-application" className="welcome-action">
                Start New Application <span>→</span>
              </a>
            </div>

            <div className="welcome-banner-art">
              <div className="banner-circle banner-circle-one" />
              <div className="banner-circle banner-circle-two" />
              <div className="banner-symbol">✦</div>
              <span className="banner-caption">YOUR JOURNEY, SIMPLIFIED</span>
            </div>
          </section>

          {/* ERROR */}
          {error && (
            <div className="dashboard-error">
              {error}
            </div>
          )}

          {/* STATISTICS */}
          <section className="stats-grid">
            <div className="stat-card">
              <div className="stat-icon stat-blue">▤</div>
              <div>
                <p>Total Applications</p>
                <h2>{loading ? "—" : applications.length}</h2>
                <span>Applications created</span>
              </div>
            </div>

            <div className="stat-card">
              <div className="stat-icon stat-orange">◷</div>
              <div>
                <p>In Progress</p>
                <h2>{loading ? "—" : inProgressApplications}</h2>
                <span>Awaiting completion</span>
              </div>
            </div>

            <div className="stat-card">
              <div className="stat-icon stat-green">✓</div>
              <div>
                <p>Completed</p>
                <h2>{loading ? "—" : completedApplications}</h2>
                <span>Simulated submissions</span>
              </div>
            </div>
          </section>

          {/* NEW APPLICATION */}
          <section className="new-application-section" id="new-application">
            <div className="section-heading">
              <div>
                <span className="section-eyebrow">GET STARTED</span>
                <h2>Create New Application</h2>
                <p>Choose your application type and provide the scenario.</p>
              </div>

              <div className="section-heading-icon">＋</div>
            </div>

            <form className="modern-application-form" onSubmit={createApplication}>
              <div className="modern-form-field">
                <label>Application Type</label>
                <select
                  value={applicationType}
                  onChange={(e) => setApplicationType(e.target.value)}
                >
                  <option value="fresh">Fresh Passport</option>
                  <option value="reissue">Passport Reissue</option>
                </select>
              </div>

              <div className="modern-form-field">
                <label>Application Scenario</label>
                <select
                  value={scenario}
                  onChange={(e) => setScenario(e.target.value)}
                >
                  <option value="standard">Standard</option>
                  <option value="lost">Lost Passport</option>
                  <option value="damaged">Damaged Passport</option>
                  <option value="expired">Expired Passport</option>
                </select>
              </div>

              <button
                type="submit"
                className="create-application-btn"
                disabled={creating}
              >
                {creating ? "Creating..." : "Create Application"}
                {!creating && <span>→</span>}
              </button>
            </form>
          </section>

          {/* APPLICATION LIST */}
          <section className="my-applications-section" id="applications">
            <div className="section-heading applications-heading">
              <div>
                <span className="section-eyebrow">APPLICATION MANAGEMENT</span>
                <h2>My Applications</h2>
                <p>View and manage your passport applications.</p>
              </div>

              <span className="application-count">
                {loading ? "Loading..." : `${applications.length} Total`}
              </span>
            </div>

            {loading ? (
              <div className="dashboard-empty">
                <div className="loading-spinner" />
                <p>Loading your applications...</p>
              </div>
            ) : applications.length === 0 ? (
              <div className="dashboard-empty">
                <div className="empty-icon">▤</div>
                <h3>No applications yet</h3>
                <p>Your applications will appear here once you create one.</p>
                <a href="#new-application" className="empty-action">
                  Create Your First Application →
                </a>
              </div>
            ) : (
              <div className="modern-application-list">
                {applications.map((application) => (
                  <article
                    className="modern-application-card"
                    key={application._id}
                  >
                    <div className="application-card-main">
                      <div className="application-type-icon">
                        {application.applicationType === "fresh" ? "✦" : "↻"}
                      </div>

                      <div className="application-card-info">
                        <div className="application-title-row">
                          <h3>
                            {application.applicationType === "fresh"
                              ? "Fresh Passport"
                              : "Passport Reissue"}
                          </h3>

                          <span
                            className={`modern-status ${statusClass(application.status)}`}
                          >
                            <span className="status-dot" />
                            {formatStatus(application.status)}
                          </span>
                        </div>

                        <p className="application-id">
                          ID: {application._id}
                        </p>

                        <div className="application-meta">
                          <span>
                            Scenario:{" "}
                            {application.scenario?.charAt(0).toUpperCase() +
                              application.scenario?.slice(1)}
                          </span>
                          <span>
                            Created:{" "}
                            {application.createdAt
                              ? new Date(application.createdAt).toLocaleDateString()
                              : "N/A"}
                          </span>
                        </div>
                      </div>
                    </div>

                    <Link
                      to={`/applicant/applications/${application._id}`}
                      className="application-details-btn"
                    >
                      View Details <span>→</span>
                    </Link>
                  </article>
                ))}
              </div>
            )}
          </section>

          {/* FOOTER */}
          <footer className="app-dashboard-footer">
            <span>✦ Passport Portal</span>
            <p>
              Academic demonstration project · Not an official Passport Seva website.
            </p>
          </footer>

        </div>
      </main>
    </div>
  );
}
