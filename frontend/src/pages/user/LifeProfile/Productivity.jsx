import { useEffect, useState } from "react";

import { saveProductivity } from "../../../services/lifeProfileService";
import { showError, showSuccess } from "../../../utils/alerts";

import "./Productivity.css";

function Productivity({ profile, onPrevious, onNext }) {
  const [formData, setFormData] = useState({
    study_hours: "",
    screen_time_limit: "",
    break_interval: "",
  });

  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (profile) {
      setFormData({
        study_hours: profile.study_hours ?? "",
        screen_time_limit: profile.screen_time_limit ?? "",
        break_interval: profile.break_interval ?? "",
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

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (
      formData.study_hours === "" ||
      Number(formData.study_hours) < 0 ||
      Number(formData.study_hours) > 24
    ) {
      showError("Please enter valid study hours.");
      return;
    }

    if (
      formData.screen_time_limit === "" ||
      Number(formData.screen_time_limit) < 0 ||
      Number(formData.screen_time_limit) > 24
    ) {
      showError("Please enter a valid screen time limit.");
      return;
    }

    if (
      formData.break_interval === "" ||
      Number(formData.break_interval) <= 0 ||
      Number(formData.break_interval) > 240
    ) {
      showError("Please enter a valid break interval.");
      return;
    }

    try {
      setSaving(true);

      const data = await saveProductivity(formData);

      await showSuccess("Productivity settings saved.");

      if (onNext) {
        onNext(data);
      }
    } catch (error) {
      console.error("Productivity error:", error);

      showError(
        error.response?.data?.message ||
          "Failed to save your productivity settings."
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <form
      className="productivity-form"
      onSubmit={handleSubmit}
    >
      <div className="productivity-intro">
        <h3>Improve your productivity</h3>

        <p>
          Set your study time, screen limit, and break preferences.
        </p>
      </div>

      <div className="productivity-grid">

        {/* Study Hours */}
        <div className="productivity-group">
          <label htmlFor="study_hours">
            Daily Study Hours
          </label>

          <input
            id="study_hours"
            type="number"
            name="study_hours"
            min="0"
            max="24"
            step="0.5"
            value={formData.study_hours}
            onChange={handleChange}
            placeholder="e.g. 3"
          />

          <small>
            Hours you usually spend studying each day.
          </small>
        </div>


        {/* Screen Time */}
        <div className="productivity-group">
          <label htmlFor="screen_time_limit">
            Screen Time Limit
          </label>

          <input
            id="screen_time_limit"
            type="number"
            name="screen_time_limit"
            min="0"
            max="24"
            step="0.5"
            value={formData.screen_time_limit}
            onChange={handleChange}
            placeholder="e.g. 6"
          />

          <small>
            Maximum screen time per day.
          </small>
        </div>


        {/* Break Interval */}
        <div className="productivity-group productivity-full">
          <label htmlFor="break_interval">
            Break Interval
          </label>

          <input
            id="break_interval"
            type="number"
            name="break_interval"
            min="1"
            max="240"
            value={formData.break_interval}
            onChange={handleChange}
            placeholder="e.g. 50"
          />

          <small>
            Take a break after this many minutes of focused work.
          </small>
        </div>

      </div>


      <div className="productivity-actions">

        <button
          type="button"
          className="productivity-back"
          onClick={onPrevious}
        >
          ← Previous
        </button>

        <button
          type="submit"
          className="productivity-next"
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

export default Productivity;