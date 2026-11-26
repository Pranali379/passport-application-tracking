
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Login() {
  const { login, loading } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    const result = await login(email, password);

    if (result.success) {
      navigate(
        result.user.role === "applicant" ? "/applicant" : "/operator"
      );
    } else {
      setError(result.message);
    }
  };

  return (
    <main className="auth-container">
      <div className="auth-layout">

        {/* Left branding panel */}
        <section className="auth-visual">
          <div className="visual-decoration visual-decoration-one" />
          <div className="visual-decoration visual-decoration-two" />

          <div className="visual-content">
            <div className="brand-logo">
              <span className="brand-icon">✦</span>
              <span>Passport Portal</span>
            </div>

            <div className="visual-main">
              <span className="visual-tag">YOUR JOURNEY STARTS HERE</span>

              <h1>
                Your passport journey,
                <span> made simpler.</span>
              </h1>

              <p>
                A smarter way to manage your passport application.
                Track progress, submit documents and stay updated
                at every step.
              </p>

              <div className="visual-features">
                <div className="visual-feature">
                  <span>✓</span>
                  <p>Easy application tracking</p>
                </div>
                <div className="visual-feature">
                  <span>✓</span>
                  <p>Organized document management</p>
                </div>
                <div className="visual-feature">
                  <span>✓</span>
                  <p>Application status updates</p>
                </div>
              </div>
            </div>

            <div className="visual-bottom">
              <span className="visual-line" />
              <p>Simple. Secure. Convenient.</p>
            </div>
          </div>
        </section>

        {/* Right login panel */}
        <section className="auth-form-panel">
          <div className="auth-form-content">
            <div className="welcome-icon">↗</div>

            <span className="form-eyebrow">WELCOME BACK</span>
            <h2>Sign in to your account</h2>
            <p className="auth-subtitle">
              Enter your details to continue to your dashboard.
            </p>

            {error && (
              <div className="error-message">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit}>
              <label htmlFor="email">Email Address</label>
              <input
                id="email"
                type="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                autoComplete="email"
                required
              />

              <div className="password-label-row">
                <label htmlFor="password">Password</label>
              </div>

              <div className="password-input-wrap">
                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  autoComplete="current-password"
                  required
                />

                <button
                  type="button"
                  className="password-toggle"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? "Hide" : "Show"}
                </button>
              </div>

              <button
                type="submit"
                className="auth-submit"
                disabled={loading}
              >
                {loading ? "Signing in..." : "Sign In"}
                {!loading && <span>→</span>}
              </button>
            </form>

            <div className="auth-footer">
              Don't have an account?
              <Link to="/register">Create Account</Link>
            </div>

            <div className="auth-divider">
              <span />
              <p>DEMONSTRATION PORTAL</p>
              <span />
            </div>

            <p className="simulation-note">
              This is an academic demonstration project.
              <br />
              Not an official Passport Seva website.
            </p>
          </div>
        </section>
      </div>
    </main>
  );
}
