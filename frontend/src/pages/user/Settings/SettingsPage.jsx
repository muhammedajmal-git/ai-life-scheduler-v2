import { useEffect, useState } from "react";
import {
  getCurrentUser,
  updateProfile,
  changePassword,
  deleteAccount,
} from "../../../services/authService";
import {
  getLifeProfile,
  saveTimeWork,
  saveAIPreferences,
  saveHealth,
} from "../../../services/lifeProfileService";
import { useAuth } from "../../../context/AuthContext";
import {
  showError,
  showSuccess,
  showDeleteConfirm,
  extractErrorMessage,
} from "../../../utils/alerts";
import { Icon3D } from "../../../components/Visual3D/Visual3D";
import {
  ProfileIcon,
  SparkleIcon,
  ClockIcon,
  LockIcon,
} from "../../../components/Icons/AppIcons";
import "./SettingsPage.css";

function SettingsPage() {
  const { user, logout, updateUserData } = useAuth();
  const [activeSection, setActiveSection] = useState("profile");
  const [loading, setLoading] = useState(true);

  const [userForm, setUserForm] = useState({
    first_name: "",
    last_name: "",
    phone: "",
  });

  const [aiForm, setAiForm] = useState({
    ai_mode: "balanced",
  });

  const [scheduleForm, setScheduleForm] = useState({
    wake_up_time: "07:00",
    sleep_time: "23:00",
    work_start_time: "09:00",
    work_end_time: "17:00",
    work_hours: 8,
  });

  const [healthForm, setHealthForm] = useState({
    water_intake_goal: 8,
    sleep_hours_target: 8,
    exercise_type: "walking",
    exercise_duration: 30,
    diet_type: "balanced",
  });

  const [passwordForm, setPasswordForm] = useState({
    current_password: "",
    new_password: "",
    confirm_password: "",
  });

  const [deletePass, setDeletePass] = useState("");

  useEffect(() => {
    let active = true;
    Promise.all([
      getCurrentUser().catch(() => null),
      getLifeProfile().catch(() => null),
    ])
      .then(([uData, pData]) => {
        if (!active) return;
        if (uData) {
          setUserForm({
            first_name: uData.first_name || "",
            last_name: uData.last_name || "",
            phone: uData.phone || "",
          });
        }
        if (pData) {
          setAiForm({ ai_mode: pData.ai_mode || "balanced" });
          setScheduleForm({
            wake_up_time: pData.wake_up_time ? pData.wake_up_time.slice(0, 5) : "07:00",
            sleep_time: pData.sleep_time ? pData.sleep_time.slice(0, 5) : "23:00",
            work_start_time: pData.work_start_time
              ? pData.work_start_time.slice(0, 5)
              : "09:00",
            work_end_time: pData.work_end_time ? pData.work_end_time.slice(0, 5) : "17:00",
            work_hours: pData.work_hours ?? 8,
          });
          setHealthForm({
            water_intake_goal: pData.water_intake_goal ?? 8,
            sleep_hours_target: pData.sleep_hours_target ?? 8,
            exercise_type: pData.exercise_type || "walking",
            exercise_duration: pData.exercise_duration ?? 30,
            diet_type: pData.diet_type || "balanced",
          });
        }
      })
      .catch((err) => {
        console.error("Load settings error:", err);
        if (active) showError("Failed to load user settings.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    try {
      const res = await updateProfile(userForm);
      updateUserData(res.user || res);
      showSuccess("Account profile updated successfully.");
    } catch (err) {
      showError(extractErrorMessage(err, "Failed to update profile."));
    }
  };

  const handleSaveAIPreferences = async (e) => {
    e.preventDefault();
    try {
      await saveAIPreferences(aiForm);
      showSuccess(
        `AI scheduling strategy updated to ${aiForm.ai_mode.toUpperCase()} mode.`
      );
    } catch (err) {
      showError(extractErrorMessage(err, "Failed to update AI preferences."));
    }
  };

  const handleSaveSchedule = async (e) => {
    e.preventDefault();
    try {
      await Promise.all([
        saveTimeWork(scheduleForm),
        saveHealth(healthForm),
      ]);
      showSuccess("Daily schedule & health targets saved.");
    } catch (err) {
      showError(extractErrorMessage(err, "Failed to save schedule preferences."));
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    if (passwordForm.new_password !== passwordForm.confirm_password) {
      showError("New passwords do not match.");
      return;
    }
    if (passwordForm.new_password.length < 8) {
      showError("New password must be at least 8 characters long.");
      return;
    }

    try {
      await changePassword({
        current_password: passwordForm.current_password,
        new_password: passwordForm.new_password,
        confirm_password: passwordForm.confirm_password,
      });
      showSuccess("Password changed successfully!");
      setPasswordForm({
        current_password: "",
        new_password: "",
        confirm_password: "",
      });
    } catch (err) {
      showError(extractErrorMessage(err, "Failed to change password."));
    }
  };

  const handleDeleteAccount = async (e) => {
    e.preventDefault();
    if (!deletePass) {
      showError("Please enter your current password to confirm.");
      return;
    }

    const conf = await showDeleteConfirm(
      "your account permanently",
      "All profile details, goals, tasks, habits, and health logs will be deactivated and inaccessible."
    );
    if (!conf.isConfirmed) return;

    try {
      await deleteAccount(deletePass);
      await showSuccess("Your account has been deactivated.");
      logout();
    } catch (err) {
      showError(extractErrorMessage(err, "Account deletion failed."));
    }
  };

  if (loading) {
    return (
      <div className="settings-page page-enter">
        <div className="skeleton-box" style={{ height: "420px" }} />
      </div>
    );
  }

  return (
    <div className="settings-page page-enter">
      {/* Header */}
      <div className="settings-header">
        <div className="settings-eyebrow">PREFERENCES & ACCOUNT CONTROLS</div>
        <h1>System Settings</h1>
        <p className="settings-subtitle">
          Customize your identity, AI behavior mode, schedule boundaries, and account security.
        </p>
      </div>

      <div className="settings-layout">
        {/* Navigation Menu */}
        <div className="settings-nav-card">
          {[
            { id: "profile", label: "Account Profile", icon: <ProfileIcon size={17} /> },
            { id: "ai", label: "AI Preferences", icon: <SparkleIcon size={17} /> },
            { id: "schedule", label: "Life & Health Targets", icon: <ClockIcon size={17} /> },
            { id: "security", label: "Security & Password", icon: <LockIcon size={17} /> },
            { id: "danger", label: "Account Management", icon: <span style={{ fontWeight: 800 }}>!</span> },
          ].map((item) => (
            <button
              type="button"
              key={item.id}
              className={`settings-nav-item ${
                activeSection === item.id ? "active" : ""
              } ${item.id === "danger" ? "danger-tab" : ""}`}
              onClick={() => setActiveSection(item.id)}
            >
              <span className="nav-icon">{item.icon}</span>
              <span className="nav-label">{item.label}</span>
            </button>
          ))}
        </div>

        {/* Main Content Panel */}
        <div className="settings-content-card">
          {/* PROFILE */}
          {activeSection === "profile" && (
            <div className="settings-section">
              <div className="section-header">
                <h2>Personal Information</h2>
                <p>Update your account display name and contact phone.</p>
              </div>

              <form onSubmit={handleSaveProfile} className="settings-form">
                <div className="form-row-2">
                  <div className="form-group">
                    <label>First Name</label>
                    <input
                      type="text"
                      required
                      value={userForm.first_name}
                      onChange={(e) =>
                        setUserForm({ ...userForm, first_name: e.target.value })
                      }
                    />
                  </div>
                  <div className="form-group">
                    <label>Last Name</label>
                    <input
                      type="text"
                      value={userForm.last_name}
                      onChange={(e) =>
                        setUserForm({ ...userForm, last_name: e.target.value })
                      }
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label>Email Address</label>
                  <input
                    type="email"
                    disabled
                    value={user?.email || ""}
                    className="disabled-input"
                  />
                  <small className="field-hint">
                    Primary email address tied to authentication credentials.
                  </small>
                </div>

                <div className="form-row-2">
                  <div className="form-group">
                    <label>Phone Number</label>
                    <input
                      type="tel"
                      placeholder="+1 555-0199"
                      value={userForm.phone}
                      onChange={(e) =>
                        setUserForm({ ...userForm, phone: e.target.value })
                      }
                    />
                  </div>

                  <div className="form-group">
                    <label>Account Role</label>
                    <div className="role-tag-display">
                      {user?.role === 1
                        ? "Administrator"
                        : user?.role === 3
                        ? "Staff Member"
                        : "Personal Pro User"}
                    </div>
                  </div>
                </div>

                <div className="settings-actions">
                  <button type="submit" className="primary-action-btn">
                    Save Profile Changes
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* AI PREFERENCES */}
          {activeSection === "ai" && (
            <div className="settings-section">
              <div className="section-header">
                <h2>AI Strategy Mode</h2>
                <p>Choose how Gemini generates schedules and prioritizes daily time blocks.</p>
              </div>

              <form onSubmit={handleSaveAIPreferences} className="settings-form">
                <div className="ai-mode-selection-grid">
                  {[
                    {
                      id: "strict",
                      title: "Strict Mode",
                      badge: "High Discipline",
                      desc: "Tight focus windows, strict accountability, and structured transitions.",
                    },
                    {
                      id: "balanced",
                      title: "Balanced Mode",
                      badge: "Recommended",
                      desc: "Optimal ratio of focus work, recovery intervals, and realistic daily goals.",
                    },
                    {
                      id: "flexible",
                      title: "Flexible Mode",
                      badge: "Adaptive",
                      desc: "High adaptability with generous buffer blocks for unpredictable days.",
                    },
                  ].map((mode) => (
                    <label
                      key={mode.id}
                      className={`ai-mode-option-card ${
                        aiForm.ai_mode === mode.id ? "selected" : ""
                      }`}
                    >
                      <input
                        type="radio"
                        name="ai_mode"
                        value={mode.id}
                        checked={aiForm.ai_mode === mode.id}
                        onChange={() => setAiForm({ ai_mode: mode.id })}
                      />
                      <Icon3D
                        color={aiForm.ai_mode === mode.id ? "green" : "navy"}
                        size="sm"
                      >
                        <SparkleIcon size={16} />
                      </Icon3D>
                      <div className="mode-card-content">
                        <div className="mode-card-top">
                          <strong>{mode.title}</strong>
                          <span className="mode-badge">{mode.badge}</span>
                        </div>
                        <p>{mode.desc}</p>
                      </div>
                    </label>
                  ))}
                </div>

                <div className="settings-actions">
                  <button type="submit" className="primary-action-btn">
                    Save AI Preference
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* SCHEDULE & HEALTH */}
          {activeSection === "schedule" && (
            <div className="settings-section">
              <div className="section-header">
                <h2>Life & Vitality Targets</h2>
                <p>Core routine boundaries used across Calendar, Health, and Gemini planning.</p>
              </div>

              <form onSubmit={handleSaveSchedule} className="settings-form">
                <div className="form-row-2">
                  <div className="form-group">
                    <label>Wake-up Time</label>
                    <input
                      type="time"
                      value={scheduleForm.wake_up_time}
                      onChange={(e) =>
                        setScheduleForm({
                          ...scheduleForm,
                          wake_up_time: e.target.value,
                        })
                      }
                    />
                  </div>
                  <div className="form-group">
                    <label>Sleep Time</label>
                    <input
                      type="time"
                      value={scheduleForm.sleep_time}
                      onChange={(e) =>
                        setScheduleForm({
                          ...scheduleForm,
                          sleep_time: e.target.value,
                        })
                      }
                    />
                  </div>
                </div>

                <div className="form-row-3">
                  <div className="form-group">
                    <label>Work Start</label>
                    <input
                      type="time"
                      value={scheduleForm.work_start_time}
                      onChange={(e) =>
                        setScheduleForm({
                          ...scheduleForm,
                          work_start_time: e.target.value,
                        })
                      }
                    />
                  </div>
                  <div className="form-group">
                    <label>Work End</label>
                    <input
                      type="time"
                      value={scheduleForm.work_end_time}
                      onChange={(e) =>
                        setScheduleForm({
                          ...scheduleForm,
                          work_end_time: e.target.value,
                        })
                      }
                    />
                  </div>
                  <div className="form-group">
                    <label>Work Hours / Day</label>
                    <input
                      type="number"
                      step="0.5"
                      min="0"
                      max="24"
                      value={scheduleForm.work_hours}
                      onChange={(e) =>
                        setScheduleForm({
                          ...scheduleForm,
                          work_hours: Number(e.target.value),
                        })
                      }
                    />
                  </div>
                </div>

                <div className="form-row-2">
                  <div className="form-group">
                    <label>Daily Water Target (Glasses)</label>
                    <input
                      type="number"
                      min="1"
                      max="30"
                      value={healthForm.water_intake_goal}
                      onChange={(e) =>
                        setHealthForm({
                          ...healthForm,
                          water_intake_goal: Number(e.target.value),
                        })
                      }
                    />
                  </div>

                  <div className="form-group">
                    <label>Sleep Target (Hours)</label>
                    <input
                      type="number"
                      step="0.5"
                      min="4"
                      max="14"
                      value={healthForm.sleep_hours_target}
                      onChange={(e) =>
                        setHealthForm({
                          ...healthForm,
                          sleep_hours_target: Number(e.target.value),
                        })
                      }
                    />
                  </div>
                </div>

                <div className="settings-actions">
                  <button type="submit" className="primary-action-btn">
                    Save Life Targets
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* SECURITY */}
          {activeSection === "security" && (
            <div className="settings-section">
              <div className="section-header">
                <h2>Security & Password</h2>
                <p>Update your login password to keep your workspace protected.</p>
              </div>

              <form onSubmit={handleChangePassword} className="settings-form">
                <div className="form-group">
                  <label>Current Password</label>
                  <input
                    type="password"
                    required
                    placeholder="Enter current password"
                    value={passwordForm.current_password}
                    onChange={(e) =>
                      setPasswordForm({
                        ...passwordForm,
                        current_password: e.target.value,
                      })
                    }
                  />
                </div>

                <div className="form-row-2">
                  <div className="form-group">
                    <label>New Password</label>
                    <input
                      type="password"
                      required
                      minLength={8}
                      placeholder="Min 8 characters"
                      value={passwordForm.new_password}
                      onChange={(e) =>
                        setPasswordForm({
                          ...passwordForm,
                          new_password: e.target.value,
                        })
                      }
                    />
                  </div>

                  <div className="form-group">
                    <label>Confirm New Password</label>
                    <input
                      type="password"
                      required
                      minLength={8}
                      placeholder="Repeat new password"
                      value={passwordForm.confirm_password}
                      onChange={(e) =>
                        setPasswordForm({
                          ...passwordForm,
                          confirm_password: e.target.value,
                        })
                      }
                    />
                  </div>
                </div>

                <div className="settings-actions">
                  <button type="submit" className="primary-action-btn">
                    Update Password
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* ACCOUNT MANAGEMENT / DANGER ZONE */}
          {activeSection === "danger" && (
            <div className="settings-section">
              <div className="section-header">
                <h2 className="danger-text">Account Management</h2>
                <p>Deactivate or delete your workspace account permanently.</p>
              </div>

              <div className="danger-action-card">
                <div>
                  <strong>Deactivate & Clear Account</strong>
                  <p>
                    Entering your password confirms permanent account deactivation and ends all active sessions.
                  </p>
                </div>

                <form onSubmit={handleDeleteAccount} className="danger-form">
                  <input
                    type="password"
                    required
                    placeholder="Confirm current password"
                    value={deletePass}
                    onChange={(e) => setDeletePass(e.target.value)}
                  />
                  <button type="submit" className="btn-danger">
                    Deactivate Account
                  </button>
                </form>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default SettingsPage;
