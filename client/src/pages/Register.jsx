
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Register() {
  const { register, loading } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
  });

  const [error, setError] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    const result = await register(
      form.name,
      form.email,
      form.password
    );

    if (result.success) {
      navigate("/applicant");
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
              <span className="visual-tag">GET STARTED TODAY</span>

              <h1>
                Your journey
                <span> begins here.</span>
              </h1>

              <p>
                Create your account and take the first step
                towards managing your passport application
                with ease.
              </p>

              <div className="visual-features">
                <div className="visual-feature">
                  <span>✓</span>
                  <p>Quick and simple registration</p>
                </div>

                <div className="visual-feature">
                  <span>✓</span>
                  <p>Manage applications in one place</p>
                </div>

                <div className="visual-feature">
                  <span>✓</span>
                  <p>Stay updated on your progress</p>
                </div>
              </div>
            </div>

            <div className="visual-bottom">
              <span className="visual-line" />
              <p>Simple. Secure. Convenient.</p>
            </div>
          </div>
        </section>

        {/* Right registration panel */}
        <section className="auth-form-panel">
          <div className="auth-form-content">
            <div className="welcome-icon">✚</div>

            <span className="form-eyebrow">CREATE YOUR ACCOUNT</span>

            <h2>Get started</h2>

            <p className="auth-subtitle">
              Fill in your details to create your Passport Portal account.
            </p>

            {error && (
              <div className="error-message">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit}>
              <label htmlFor="name">Full Name</label>

              <input
                id="name"
                type="text"
                name="name"
                placeholder="Enter your full name"
                value={form.name}
                onChange={handleChange}
                autoComplete="name"
                required
              />

              <label htmlFor="email">Email Address</label>

              <input
                id="email"
                type="email"
                name="email"
                placeholder="you@example.com"
                value={form.email}
                onChange={handleChange}
                autoComplete="email"
                required
              />

              <label htmlFor="password">Password</label>

              <div className="password-input-wrap">
                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  name="password"
                  placeholder="Minimum 8 characters"
                  value={form.password}
                  onChange={handleChange}
                  minLength={8}
                  autoComplete="new-password"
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
                {loading ? "Creating Account..." : "Create Account"}
                {!loading && <span>→</span>}
              </button>
            </form>

            <div className="auth-footer">
              Already have an account?
              <Link to="/login">Sign In</Link>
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
