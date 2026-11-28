import { useEffect, useState } from "react";

import { saveHabits } from "../../../services/lifeProfileService";
import { showError, showSuccess } from "../../../utils/alerts";

import "./Habits.css";

function Habits({ profile, onPrevious, onNext }) {
  const [formData, setFormData] = useState({
    good_habits: "",
    bad_habits: "",
  });

  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (profile) {
      setFormData({
        good_habits: profile.good_habits || "",
        bad_habits: profile.bad_habits || "",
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

    if (!formData.good_habits.trim()) {
      showError("Please enter your good habits.");
      return;
    }

    if (!formData.bad_habits.trim()) {
      showError("Please enter your bad habits.");
      return;
    }

    try {
      setSaving(true);

      const data = await saveHabits(formData);

      await showSuccess("Habits saved successfully.");

      if (onNext) {
        onNext(data);
      }
    } catch (error) {
      console.error("Habits error:", error);

      showError(
        error.response?.data?.message ||
          "Failed to save your habits."
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <form className="habits-form" onSubmit={handleSubmit}>

      <div className="habits-intro">
        <h3>Build better routines</h3>

        <p>
          Tell us about the habits you want to maintain or improve.
        </p>
      </div>

      <div className="habits-grid">

        <div className="habits-group">
          <label htmlFor="good_habits">
            Good Habits
          </label>

          <textarea
            id="good_habits"
            name="good_habits"
            value={formData.good_habits}
            onChange={handleChange}
            placeholder="e.g. Reading, Exercise, Meditation"
            rows="5"
          />

          <small>
            Add habits you want to continue.
          </small>
        </div>


        <div className="habits-group">
          <label htmlFor="bad_habits">
            Bad Habits
          </label>

          <textarea
            id="bad_habits"
            name="bad_habits"
            value={formData.bad_habits}
            onChange={handleChange}
            placeholder="e.g. Late sleeping, Excessive screen time"
            rows="5"
          />

          <small>
            Add habits you want to reduce or stop.
          </small>
        </div>

      </div>


      <div className="habits-actions">

        <button
          type="button"
          className="habits-back"
          onClick={onPrevious}
        >
          ← Previous
        </button>

        <button
          type="submit"
          className="habits-next"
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

export default Habits;