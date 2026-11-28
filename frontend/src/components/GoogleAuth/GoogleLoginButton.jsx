import { useEffect, useRef } from "react";
import { useAuth } from "../../context/AuthContext";
import { showError, showSuccess } from "../../utils/alerts";
import "./GoogleLoginButton.css";

const GOOGLE_CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID || "";

function GoogleLoginButton({ onSuccess }) {
  const { googleLogin } = useAuth();
  const googleBtnRef = useRef(null);

  const handleCredentialResponse = async (response) => {
    try {
      if (!response.credential) {
        showError("Google credential not received.");
        return;
      }
      const data = await googleLogin(response.credential);
      await showSuccess("Signed in with Google successfully!");
      if (onSuccess) {
        onSuccess(data);
      }
    } catch (error) {
      console.error("Google Auth Error:", error);
      showError(
        error.response?.data?.message || "Google authentication failed. Please try again."
      );
    }
  };

  useEffect(() => {
    if (!GOOGLE_CLIENT_ID) return;

    const initializeGoogle = () => {
      if (window.google?.accounts?.id) {
        window.google.accounts.id.initialize({
          client_id: GOOGLE_CLIENT_ID,
          callback: handleCredentialResponse,
        });

        if (googleBtnRef.current) {
          window.google.accounts.id.renderButton(googleBtnRef.current, {
            theme: "outline",
            size: "large",
            width: "100%",
            text: "continue_with",
            shape: "rectangular",
          });
        }
      }
    };

    if (window.google?.accounts?.id) {
      initializeGoogle();
    } else {
      const script = document.createElement("script");
      script.src = "https://accounts.google.com/gsi/client";
      script.async = true;
      script.defer = true;
      script.onload = initializeGoogle;
      document.body.appendChild(script);
    }
  }, []);

  const handleFallbackClick = () => {
    if (!GOOGLE_CLIENT_ID) {
      showError(
        "Google OAuth Client ID is not configured yet. Please add VITE_GOOGLE_CLIENT_ID to your frontend .env file to enable live Google One-Tap & Sign-In.",
        "Google Sign-In Setup"
      );
    }
  };

  return (
    <div className="google-auth-container">
      {GOOGLE_CLIENT_ID ? (
        <div ref={googleBtnRef} className="google-btn-slot"></div>
      ) : (
        <button
          type="button"
          className="google-custom-btn"
          onClick={handleFallbackClick}
        >
          <svg className="google-icon" viewBox="0 0 24 24" width="18" height="18">
            <path
              fill="#4285F4"
              d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
            />
            <path
              fill="#34A853"
              d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
            />
            <path
              fill="#FBBC05"
              d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
            />
            <path
              fill="#EA4335"
              d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
            />
          </svg>
          <span>Continue with Google</span>
        </button>
      )}
    </div>
  );
}

export default GoogleLoginButton;
