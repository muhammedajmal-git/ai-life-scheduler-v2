import { useEffect, useState } from "react";

import { saveGoals } from "../../../services/lifeProfileService";
import { showError, showSuccess } from "../../../utils/alerts";

import "./Goals.css";

function Goals({ profile, onNext, onPrevious }) {
  const [formData, setFormData] = useState({
    main_goal: "",
    secondary_goal: "",
    daily_focus_hours: "",
  });

  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (profile) {
      setFormData({
        main_goal: profile.main_goal || "",
        secondary_goal: profile.secondary_goal || "",
        daily_focus_hours: profile.daily_focus_hours ?? "",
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

    if (!formData.main_goal.trim()) {
      showError("Please enter your main goal.");
      return;
    }

    if (!formData.secondary_goal.trim()) {
      showError("Please enter your secondary goal.");
      return;
    }

    if (
      formData.daily_focus_hours === "" ||
      Number(formData.daily_focus_hours) < 0 ||
      Number(formData.daily_focus_hours) > 24
    ) {
      showError("Please enter valid daily focus hours.");
      return;
    }

    try {
      setSaving(true);

      const data = await saveGoals(formData);

      await showSuccess("Goals saved successfully.");

      if (onNext) {
        onNext(data);
      }
    } catch (error) {
      console.error("Goals error:", error);

      showError(
        error.response?.data?.message ||
          "Failed to save your goals."
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <form className="goals-form" onSubmit={handleSubmit}>
      <div className="goals-intro">
        <h3>Set your goals</h3>
        <p>
          Tell us what you want to achieve and how much time you can focus each day.
        </p>
      </div>

      <div className="goals-grid">
        <div className="goals-group goals-full">
          <label htmlFor="main_goal">
            Main Goal
          </label>

          <textarea
            id="main_goal"
            name="main_goal"
            value={formData.main_goal}
            onChange={handleChange}
            placeholder="e.g. Become a full-stack developer"
            rows="4"
          />
        </div>

        <div className="goals-group goals-full">
          <label htmlFor="secondary_goal">
            Secondary Goal
          </label>

          <textarea
            id="secondary_goal"
            name="secondary_goal"
            value={formData.secondary_goal}
            onChange={handleChange}
            placeholder="e.g. Improve communication skills"
            rows="4"
          />
        </div>

        <div className="goals-group">
          <label htmlFor="daily_focus_hours">
            Daily Focus Hours
          </label>

          <input
            id="daily_focus_hours"
            type="number"
            name="daily_focus_hours"
            min="0"
            max="24"
            step="0.5"
            value={formData.daily_focus_hours}
            onChange={handleChange}
            placeholder="e.g. 4"
          />

          <small>
            Enter the number of hours you can focus each day.
          </small>
        </div>
      </div>

      <div className="goals-actions">
        <button
          type="button"
          className="goals-back"
          onClick={onPrevious}
        >
          ← Previous
        </button>

        <button
          type="submit"
          className="goals-next"
          disabled={saving}
        >
          {saving ? "Saving..." : "Save & Continue →"}
        </button>
      </div>
    </form>
  );
}

export default Goals;