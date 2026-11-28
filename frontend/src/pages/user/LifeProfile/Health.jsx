import { useEffect, useState } from "react";

import { saveHealth } from "../../../services/lifeProfileService";
import { showError, showSuccess } from "../../../utils/alerts";

import "./Health.css";

function Health({ profile, onPrevious, onNext }) {
  const [formData, setFormData] = useState({
    exercise_type: "",
    exercise_duration: "",
    diet_type: "",
    water_intake_goal: "",
    sleep_hours_target: "",
  });

  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (profile) {
      setFormData({
        exercise_type: profile.exercise_type || "",
        exercise_duration: profile.exercise_duration ?? "",
        diet_type: profile.diet_type || "",
        water_intake_goal: profile.water_intake_goal ?? "",
        sleep_hours_target: profile.sleep_hours_target ?? "",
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

    if (!formData.exercise_type) {
      showError("Please select your exercise type.");
      return;
    }

    if (
      formData.exercise_duration === "" ||
      Number(formData.exercise_duration) < 0
    ) {
      showError("Please enter your exercise duration.");
      return;
    }

    if (!formData.diet_type) {
      showError("Please select your diet type.");
      return;
    }

    if (
      formData.water_intake_goal === "" ||
      Number(formData.water_intake_goal) <= 0
    ) {
      showError("Please enter your daily water goal.");
      return;
    }

    if (
      formData.sleep_hours_target === "" ||
      Number(formData.sleep_hours_target) <= 0 ||
      Number(formData.sleep_hours_target) > 24
    ) {
      showError("Please enter a valid sleep target.");
      return;
    }

    try {
      setSaving(true);

      const data = await saveHealth(formData);

      await showSuccess("Health information saved.");

      if (onNext) {
        onNext(data);
      }
    } catch (error) {
      console.error("Health error:", error);

      showError(
        error.response?.data?.message ||
          "Failed to save your health information."
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <form className="health-form" onSubmit={handleSubmit}>

      <div className="health-intro">
        <h3>Your health routine</h3>

        <p>
          Add your exercise, diet, water, and sleep preferences.
        </p>
      </div>


      <div className="health-grid">

        {/* Exercise Type */}
        <div className="health-group">
          <label htmlFor="exercise_type">
            Exercise Type
          </label>

          <select
            id="exercise_type"
            name="exercise_type"
            value={formData.exercise_type}
            onChange={handleChange}
          >
            <option value="">
              Select exercise type
            </option>

            <option value="gym">
              Gym
            </option>

            <option value="yoga">
              Yoga
            </option>

            <option value="running">
              Running
            </option>

            <option value="home">
              Home Workout
            </option>

            <option value="walking">
              Walking
            </option>

            <option value="none">
              None
            </option>
          </select>
        </div>


        {/* Exercise Duration */}
        <div className="health-group">
          <label htmlFor="exercise_duration">
            Exercise Duration
          </label>

          <input
            id="exercise_duration"
            type="number"
            name="exercise_duration"
            min="0"
            max="1440"
            value={formData.exercise_duration}
            onChange={handleChange}
            placeholder="e.g. 30"
          />

          <small>
            Minutes per day.
          </small>
        </div>


        {/* Diet */}
        <div className="health-group">
          <label htmlFor="diet_type">
            Diet Type
          </label>

          <select
            id="diet_type"
            name="diet_type"
            value={formData.diet_type}
            onChange={handleChange}
          >
            <option value="">
              Select diet type
            </option>

            <option value="veg">
              Vegetarian
            </option>

            <option value="nonveg">
              Non-Vegetarian
            </option>

            <option value="vegan">
              Vegan
            </option>

            <option value="keto">
              Keto
            </option>

            <option value="balanced">
              Balanced
            </option>
          </select>
        </div>


        {/* Water */}
        <div className="health-group">
          <label htmlFor="water_intake_goal">
            Daily Water Goal
          </label>

          <input
            id="water_intake_goal"
            type="number"
            name="water_intake_goal"
            min="0"
            max="20"
            step="0.1"
            value={formData.water_intake_goal}
            onChange={handleChange}
            placeholder="e.g. 2.5"
          />

          <small>
            Litres per day.
          </small>
        </div>


        {/* Sleep */}
        <div className="health-group health-full">
          <label htmlFor="sleep_hours_target">
            Sleep Target
          </label>

          <input
            id="sleep_hours_target"
            type="number"
            name="sleep_hours_target"
            min="1"
            max="24"
            step="0.5"
            value={formData.sleep_hours_target}
            onChange={handleChange}
            placeholder="e.g. 8"
          />

          <small>
            Target hours of sleep per day.
          </small>
        </div>

      </div>


      <div className="health-actions">

        <button
          type="button"
          className="health-back"
          onClick={onPrevious}
        >
          ← Previous
        </button>

        <button
          type="submit"
          className="health-next"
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

export default Health;