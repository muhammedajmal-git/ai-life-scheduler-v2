import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { signupUser } from "../../services/authService";
import { showError, showSuccess, extractErrorMessage } from "../../utils/alerts";
import GoogleLoginButton from "../../components/GoogleAuth/GoogleLoginButton";
import { AIOrb3D } from "../../components/Visual3D/Visual3D";
import { SparkleIcon } from "../../components/Icons/AppIcons";
import "./Signup.css";

function Signup() {
  const navigate = useNavigate();

  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [password2, setPassword2] = useState("");

  const [showPassword, setShowPassword] = useState(false);
  const [showPassword2, setShowPassword2] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (password.length < 8) {
      showError("Password must be at least 8 characters long.");
      return;
    }

    if (password !== password2) {
      showError("Passwords do not match.");
      return;
    }

    setLoading(true);

    try {
      const response = await signupUser({
        first_name: firstName.trim(),
        last_name: lastName.trim(),
        username: username.trim(),
        email: email.trim().toLowerCase(),
        phone: phone.trim(),
        password,
        confirm_password: password2,
      });

      await showSuccess(
        response?.message || "Account created successfully. Please sign in.",
        "Workspace Created"
      );

      navigate("/login");
    } catch (error) {
      console.error("Signup error:", error);

      showError(
        extractErrorMessage(error, "Signup failed. Please try again.")
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="signup-page">
      {/* Left Brand Section */}
      <div className="signup-brand-section">
        <div className="signup-brand-content">
          <div
            className="signup-brand-logo"
            onClick={() => navigate("/")}
            style={{ cursor: "pointer" }}
          >
            <span className="signup-brand-icon">
              <SparkleIcon size={20} />
            </span>
            <span>AI Life Scheduler</span>
          </div>

          <div className="signup-orb-wrapper">
            <AIOrb3D compact />
          </div>

          <div className="signup-brand-main">
            <p className="signup-brand-small">START YOUR JOURNEY</p>
            <h1>
              Build a life
              <br />
              <span>you love.</span>
            </h1>
            <p>
              Create your personal productivity command center, calibrate your habits, and let Gemini AI synthesize your optimal daily routine.
            </p>
          </div>

          <div className="signup-benefits">
            <div className="signup-benefit">
              <span>01</span>
              <div>
                <strong>Calibrate your goals</strong>
                <p>Define long-term aspirations and daily focus capacity.</p>
              </div>
            </div>

            <div className="signup-benefit">
              <span>02</span>
              <div>
                <strong>Automate your habits</strong>
                <p>Track streaks alongside hydration, sleep, and fitness.</p>
              </div>
            </div>

            <div className="signup-benefit">
              <span>03</span>
              <div>
                <strong>Let Gemini guide you</strong>
                <p>Generate and apply structured schedules in one click.</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Signup Form */}
      <div className="signup-form-section">
        <div className="signup-card">
          <div className="signup-mobile-logo">
            <span className="signup-brand-icon">
              <SparkleIcon size={18} />
            </span>
            <span>AI Life Scheduler</span>
          </div>

          <div className="signup-header">
            <p className="signup-welcome">CREATE YOUR ACCOUNT</p>
            <h2>Start your journey</h2>
            <p>Set up your workspace and unlock intelligent life planning.</p>
          </div>

          <form onSubmit={handleSubmit} className="signup-form">
            <div className="signup-name-grid">
              <div className="signup-form-group">
                <label htmlFor="firstName">First Name</label>
                <input
                  id="firstName"
                  type="text"
                  value={firstName}
                  onChange={(e) => setFirstName(e.target.value)}
                  placeholder="First name"
                  maxLength={50}
                  required
                />
              </div>

              <div className="signup-form-group">
                <label htmlFor="lastName">Last Name</label>
                <input
                  id="lastName"
                  type="text"
                  value={lastName}
                  onChange={(e) => setLastName(e.target.value)}
                  placeholder="Last name"
                  maxLength={50}
                  required
                />
              </div>
            </div>

            <div className="signup-form-group">
              <label htmlFor="username">Username</label>
              <input
                id="username"
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="Choose a username"
                maxLength={50}
                required
              />
            </div>

            <div className="signup-form-group">
              <label htmlFor="signupEmail">Email address</label>
              <input
                id="signupEmail"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter your email"
                maxLength={100}
                required
              />
            </div>

            <div className="signup-form-group">
              <label htmlFor="phone">Phone number</label>
              <input
                id="phone"
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="Enter phone number"
                maxLength={15}
                required
              />
            </div>

            <div className="signup-password-grid">
              <div className="signup-form-group">
                <label htmlFor="signupPassword">Password</label>
                <div className="signup-password-wrapper">
                  <input
                    id="signupPassword"
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Min 8 characters"
                    minLength={8}
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                  >
                    {showPassword ? "Hide" : "Show"}
                  </button>
                </div>
              </div>

              <div className="signup-form-group">
                <label htmlFor="confirmPassword">Confirm Password</label>
                <div className="signup-password-wrapper">
                  <input
                    id="confirmPassword"
                    type={showPassword2 ? "text" : "password"}
                    value={password2}
                    onChange={(e) => setPassword2(e.target.value)}
                    placeholder="Confirm password"
                    minLength={8}
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword2(!showPassword2)}
                  >
                    {showPassword2 ? "Hide" : "Show"}
                  </button>
                </div>
              </div>
            </div>

            <button
              type="submit"
              className="signup-submit-btn"
              disabled={loading}
            >
              {loading ? (
                <>
                  <span className="signup-spinner" />
                  <span>Creating Account...</span>
                </>
              ) : (
                <>
                  <span>Create Account</span>
                  <span className="btn-arrow">→</span>
                </>
              )}
            </button>
          </form>

          <div className="signup-divider">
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

          <div className="signup-footer">
            <p>Already have an account?</p>
            <button type="button" onClick={() => navigate("/login")}>
              Sign in
            </button>
          </div>

          <button
            type="button"
            className="signup-home-btn"
            onClick={() => navigate("/")}
          >
            ← Back to Home
          </button>
        </div>
      </div>
    </div>
  );
}

export default Signup;
