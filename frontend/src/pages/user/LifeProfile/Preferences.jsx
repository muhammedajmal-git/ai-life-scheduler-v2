import { useEffect, useState } from "react";

import { savePreferences } from "../../../services/lifeProfileService";
import { showError, showSuccess } from "../../../utils/alerts";

import "./Preferences.css";

function Preferences({ profile, onPrevious, onNext }) {
  const [formData, setFormData] = useState({
    preferred_work_time: "",
    weekend_plan: "",
  });

  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (profile) {
      setFormData({
        preferred_work_time:
          profile.preferred_work_time || "",

        weekend_plan:
          profile.weekend_plan || "",
      });
    }
  }, [profile]);

  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const getWorkTimeMessage = () => {
    if (formData.preferred_work_time === "morning") {
      return "Important tasks can be planned earlier in your day.";
    }

    if (formData.preferred_work_time === "afternoon") {
      return "Your main focus tasks can be planned around the afternoon.";
    }

    if (formData.preferred_work_time === "evening") {
      return "Focus-heavy tasks can be planned later in your day.";
    }

    if (formData.preferred_work_time === "night") {
      return "Your schedule can prioritize tasks during your night routine.";
    }

    return "Select your preferred work time.";
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!formData.preferred_work_time) {
      showError("Please select your preferred work time.");
      return;
    }

    if (!formData.weekend_plan.trim()) {
      showError("Please enter your weekend plan.");
      return;
    }

    try {
      setSaving(true);

      const data = await savePreferences(formData);

      await showSuccess("Preferences saved successfully.");

      if (onNext) {
        onNext(data);
      }
    } catch (error) {
      console.error("Preferences error:", error);

      showError(
        error.response?.data?.message ||
          "Failed to save your preferences."
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <form
      className="preferences-form"
      onSubmit={handleSubmit}
    >
      <div className="preferences-intro">
        <h3>Set your preferences</h3>

        <p>
          Tell us when you prefer to work and how you spend your weekends.
        </p>
      </div>

      <div className="preferences-grid">

        {/* Preferred Work Time */}
        <div className="preferences-group">
          <label htmlFor="preferred_work_time">
            Preferred Work Time
          </label>

          <select
            id="preferred_work_time"
            name="preferred_work_time"
            value={formData.preferred_work_time}
            onChange={handleChange}
          >
            <option value="">
              Select preferred time
            </option>

            <option value="morning">
              Morning
            </option>

            <option value="afternoon">
              Afternoon
            </option>

            <option value="evening">
              Evening
            </option>

            <option value="night">
              Night
            </option>
          </select>
        </div>


        {/* Weekend Plan */}
        <div className="preferences-group preferences-full">
          <label htmlFor="weekend_plan">
            Weekend Plan
          </label>

          <textarea
            id="weekend_plan"
            name="weekend_plan"
            value={formData.weekend_plan}
            onChange={handleChange}
            placeholder="e.g. Family time, exercise, study, relaxation"
            rows="5"
          />

          <small>
            Describe how you usually spend your weekends.
          </small>
        </div>

      </div>


      {/* Conditional Message */}
      <div className="preferences-message">
        <span>✦</span>

        <p>
          {getWorkTimeMessage()}
        </p>
      </div>


      <div className="preferences-actions">

        <button
          type="button"
          className="preferences-back"
          onClick={onPrevious}
        >
          ← Previous
        </button>

        <button
          type="submit"
          className="preferences-next"
          disabled={saving}
        >
          {saving
            ? "Saving..."
            : "Save & Continue →"}
        </button>

      </div>

    </form>
  );
}

export default Preferences; 