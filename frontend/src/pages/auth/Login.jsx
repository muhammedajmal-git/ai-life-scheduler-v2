import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { showError, showSuccess, extractErrorMessage } from "../../utils/alerts";
import GoogleLoginButton from "../../components/GoogleAuth/GoogleLoginButton";
import { AIOrb3D } from "../../components/Visual3D/Visual3D";
import { SparkleIcon, MailIcon, LockIcon } from "../../components/Icons/AppIcons";
import "./Login.css";

function Login() {
  const navigate = useNavigate();
  const { login, loading } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      const data = await login(email, password);

      await showSuccess("Welcome back to AI Life Scheduler!", "Signed In");

      if (data.user.role === 1) {
        navigate("/admin");
      } else {
        navigate("/dashboard");
      }
    } catch (error) {
      console.error("Login error:", error);

      showError(
        extractErrorMessage(error, "Invalid email or password.")
      );
    }
  };

  return (
    <div className="auth-page">
      {/* Left Brand Canvas */}
      <div className="auth-brand-section">
        <div className="brand-content">
          <div className="brand-logo" onClick={() => navigate("/")} style={{ cursor: "pointer" }}>
            <span className="brand-icon">
              <SparkleIcon size={20} />
            </span>
            <span>AI Life Scheduler</span>
          </div>

          <div className="auth-3d-showcase">
            <AIOrb3D />
          </div>

          <div className="brand-main">
            <p className="brand-small-title">YOUR LIFE. YOUR PLAN. YOUR AI.</p>
            <h1>
              Plan smarter.
              <br />
              <span>Live better.</span>
            </h1>
            <p>
              Organize your goals, daily priorities, habits, and wellness rhythm inside one unified intelligent workspace.
            </p>
          </div>

          <div className="brand-features">
            <div className="brand-feature">
              <span>✓</span>
              <p>Personalized Gemini schedule generation</p>
            </div>
            <div className="brand-feature">
              <span>✓</span>
              <p>Real-time goal, habit, and streak analytics</p>
            </div>
            <div className="brand-feature">
              <span>✓</span>
              <p>End-to-end encrypted personal data isolation</p>
            </div>
          </div>
        </div>
      </div>

      {/* Form Section */}
      <div className="auth-form-section">
        <div className="auth-card">
          <div className="auth-mobile-logo">
            <span className="brand-icon">
              <SparkleIcon size={18} />
            </span>
            <span>AI Life Scheduler</span>
          </div>

          <div className="auth-header">
            <p className="auth-welcome">WELCOME BACK</p>
            <h2>Sign in to your workspace</h2>
            <p>Continue orchestrating a focused, balanced day.</p>
          </div>

          <form onSubmit={handleSubmit} className="auth-form">
            <div className="form-group">
              <label htmlFor="email">Email address</label>
              <div className="input-wrapper">
                <span className="input-icon">
                  <MailIcon size={17} />
                </span>
                <input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter your email"
                  required
                />
              </div>
            </div>

            <div className="form-group">
              <div className="label-row">
                <label htmlFor="password">Password</label>
              </div>
              <div className="input-wrapper">
                <span className="input-icon">
                  <LockIcon size={17} />
                </span>
                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  required
                />
                <button
                  type="button"
                  className="password-toggle"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label="Toggle password visibility"
                >
                  {showPassword ? "Hide" : "Show"}
                </button>
              </div>
            </div>

            <button
              type="submit"
              className="auth-submit-btn"
              disabled={loading}
            >
              {loading ? (
                <>
                  <span className="button-spinner" />
                  <span>Signing in...</span>
                </>
              ) : (
                <>
                  <span>Sign In</span>
                  <span className="btn-arrow">→</span>
                </>
              )}
            </button>
          </form>

          <div className="auth-divider">
            <span>OR CONTINUE WITH</span>
          </div>

          <GoogleLoginButton
            onSuccess={(data) => {
              if (data.user?.role === 1) {
                navigate("/admin");
              } else {
                navigate("/dashboard");
              }
            }}
          />

          <div className="auth-footer">
            <p>Don't have an account?</p>
            <button
              type="button"
              className="auth-link-btn"
              onClick={() => navigate("/signup")}
            >
              Create an account
            </button>
          </div>

          <button
            type="button"
            className="back-home-btn"
            onClick={() => navigate("/")}
          >
            ← Back to Home
          </button>
        </div>
      </div>
    </div>
  );
}

export default Login;
