import { useEffect, useMemo, useState } from "react";

import { saveWellness } from "../../../services/lifeProfileService";
import { showError, showSuccess } from "../../../utils/alerts";

import "./Wellness.css";

function Wellness({ profile, onPrevious, onNext }) {
  const [formData, setFormData] = useState({
    stress_level: "",
    meditation_time: "",
  });

  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (profile) {
      setFormData({
        stress_level: profile.stress_level || "",
        meditation_time: profile.meditation_time ?? "",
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

  const wellnessMessage = useMemo(() => {
    if (!formData.stress_level) {
      return "Select your current stress level.";
    }

    if (formData.stress_level === "low") {
      return "Your current stress level is low.";
    }

    if (formData.stress_level === "medium") {
      return "Regular breaks and relaxation may help maintain balance.";
    }

    if (formData.stress_level === "high") {
      return "Consider adding more rest and relaxation to your routine.";
    }

    return "";
  }, [formData.stress_level]);

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!formData.stress_level) {
      showError("Please select your stress level.");
      return;
    }

    if (
      formData.meditation_time === "" ||
      Number(formData.meditation_time) < 0 ||
      Number(formData.meditation_time) > 1440
    ) {
      showError("Please enter a valid meditation time.");
      return;
    }

    try {
      setSaving(true);

      const data = await saveWellness(formData);

      await showSuccess("Wellness information saved.");

      if (onNext) {
        onNext(data);
      }
    } catch (error) {
      console.error("Wellness error:", error);

      showError(
        error.response?.data?.message ||
          "Failed to save your wellness information."
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <form className="wellness-form" onSubmit={handleSubmit}>

      <div className="wellness-intro">
        <h3>Take care of your wellbeing</h3>

        <p>
          Tell us about your stress level and relaxation routine.
        </p>
      </div>


      <div className="wellness-grid">

        {/* Stress Level */}
        <div className="wellness-group">
          <label htmlFor="stress_level">
            Stress Level
          </label>

          <select
            id="stress_level"
            name="stress_level"
            value={formData.stress_level}
            onChange={handleChange}
          >
            <option value="">
              Select stress level
            </option>

            <option value="low">
              Low
            </option>

            <option value="medium">
              Medium
            </option>

            <option value="high">
              High
            </option>
          </select>
        </div>


        {/* Meditation */}
        <div className="wellness-group">
          <label htmlFor="meditation_time">
            Daily Meditation
          </label>

          <input
            id="meditation_time"
            type="number"
            name="meditation_time"
            min="0"
            max="1440"
            value={formData.meditation_time}
            onChange={handleChange}
            placeholder="e.g. 15"
          />

          <small>
            Minutes per day.
          </small>
        </div>

      </div>


      {/* Dynamic Message */}
      <div className="wellness-message">
        <span>✦</span>
        <p>{wellnessMessage}</p>
      </div>


      <div className="wellness-actions">

        <button
          type="button"
          className="wellness-back"
          onClick={onPrevious}
        >
          ← Previous
        </button>

        <button
          type="submit"
          className="wellness-next"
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

export default Wellness;