import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import {
  getLifeProfile,
  getProfileCompletion,
} from "../../../services/lifeProfileService";
import { showError, showSuccess } from "../../../utils/alerts";

import BasicInformation from "./BasicInformation";
import TimeWork from "./TimeWork";
import Goals from "./Goals";
import Habits from "./Habits";
import Health from "./Health";
import Productivity from "./Productivity";
import Wellness from "./Wellness";
import Preferences from "./Preferences";
import AIPreferences from "./AIPreferences";

import "./LifeProfile.css";

function LifeProfile() {
  const navigate = useNavigate();

  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [currentStep, setCurrentStep] = useState(1);

  const steps = [
    "Basic Information",
    "Time & Work",
    "Goals",
    "Habits",
    "Health",
    "Productivity",
    "Wellness",
    "Preferences",
    "AI Preferences",
  ];

  useEffect(() => {
    let active = true;
    getLifeProfile()
      .then((data) => {
        if (active) setProfile(data);
      })
      .catch((error) => {
        console.error("Life profile error:", error);
        if (active) {
          showError(
            error.response?.data?.message || "Failed to load your profile."
          );
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const handleNext = (updatedProfile) => {
    if (updatedProfile) {
      setProfile(updatedProfile);
    }

    if (currentStep < steps.length) {
      setCurrentStep((step) => step + 1);
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const handlePrevious = () => {
    if (currentStep > 1) {
      setCurrentStep((step) => step - 1);
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const handleProfileComplete = async (updatedProfile) => {
    if (updatedProfile) {
      setProfile(updatedProfile);
    }

    try {
      const completionData = await getProfileCompletion();
      const completion =
        completionData?.completion_percentage ??
        completionData?.completion ??
        0;

      if (completion >= 100 || completionData?.is_complete) {
        await showSuccess(
          "Your Life Profile is calibrated! Personalized AI scheduling is now unlocked.",
          "Setup Complete"
        );
        navigate("/dashboard");
        return;
      }

      showError(
        "Your profile is not complete yet. Please complete all required steps."
      );
    } catch (error) {
      console.error("Profile completion error:", error);
      showError(
        error.response?.data?.message || "Failed to check profile completion."
      );
    }
  };

  if (loading) {
    return (
      <div className="life-profile-loading page-enter">
        <div className="spinner" />
        <p>Loading your calibration profile...</p>
      </div>
    );
  }

  const completion =
    profile?.completion_percentage ?? profile?.completion ?? 0;

  return (
    <div className="life-profile-page page-enter">
      {/* Header Banner */}
      <section className="life-profile-header">
        <div>
          <p className="life-profile-eyebrow">PERSONAL CALIBRATION</p>
          <h1>Life Profile Wizard</h1>
          <p className="life-profile-sub">
            Tailor your daily rhythm, productivity bounds, and AI strategy across 9 quick steps.
          </p>
        </div>

        <div className="profile-completion-badge">
          <div className="completion-ring-info">
            <strong>{completion}%</strong>
            <small>Profile Complete</small>
          </div>
          <div className="completion-mini-track">
            <div
              className="completion-mini-fill"
              style={{ width: `${Math.min(completion, 100)}%` }}
            />
          </div>
        </div>
      </section>

      {/* Stepper Bar */}
      <section className="profile-progress">
        <div className="progress-track">
          <div
            className="progress-value"
            style={{
              width: `${Math.max(11, (currentStep / steps.length) * 100)}%`,
            }}
          />
        </div>

        <div className="step-list" role="tablist" aria-label="Life profile steps">
          {steps.map((step, index) => {
            const stepNumber = index + 1;
            const isActive = stepNumber === currentStep;
            const isCompleted = stepNumber < currentStep;

            return (
              <button
                type="button"
                key={step}
                onClick={() => setCurrentStep(stepNumber)}
                className={`profile-step ${isActive ? "active" : ""} ${
                  isCompleted ? "completed" : ""
                }`}
              >
                <div className="step-number">
                  {isCompleted ? "✓" : stepNumber}
                </div>
                <span>{step}</span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Step Form Card */}
      <section className="life-profile-card">
        <div className="profile-card-header">
          <div className="step-pill-tag">
            STEP {currentStep} OF {steps.length}
          </div>
          <h2>{steps[currentStep - 1]}</h2>
        </div>

        <div className="profile-step-content" key={currentStep}>
          {currentStep === 1 && (
            <BasicInformation profile={profile} onNext={handleNext} />
          )}
          {currentStep === 2 && (
            <TimeWork
              profile={profile}
              onPrevious={handlePrevious}
              onNext={handleNext}
            />
          )}
          {currentStep === 3 && (
            <Goals
              profile={profile}
              onPrevious={handlePrevious}
              onNext={handleNext}
            />
          )}
          {currentStep === 4 && (
            <Habits
              profile={profile}
              onPrevious={handlePrevious}
              onNext={handleNext}
            />
          )}
          {currentStep === 5 && (
            <Health
              profile={profile}
              onPrevious={handlePrevious}
              onNext={handleNext}
            />
          )}
          {currentStep === 6 && (
            <Productivity
              profile={profile}
              onPrevious={handlePrevious}
              onNext={handleNext}
            />
          )}
          {currentStep === 7 && (
            <Wellness
              profile={profile}
              onPrevious={handlePrevious}
              onNext={handleNext}
            />
          )}
          {currentStep === 8 && (
            <Preferences
              profile={profile}
              onPrevious={handlePrevious}
              onNext={handleNext}
            />
          )}
          {currentStep === 9 && (
            <AIPreferences
              profile={profile}
              onPrevious={handlePrevious}
              onNext={handleProfileComplete}
            />
          )}
        </div>
      </section>
    </div>
  );
}

export default LifeProfile;
