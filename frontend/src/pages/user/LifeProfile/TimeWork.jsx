import { useEffect, useState } from "react";
import { saveTimeWork } from "../../../services/lifeProfileService";
import { showError, showSuccess } from "../../../utils/alerts";
import "./TimeWork.css";

function TimeWork({ profile, onNext, onPrevious }) {
  const [formData, setFormData] = useState({
    wake_up_time: "",
    sleep_time: "",
    work_start_time: "",
    work_end_time: "",
    work_hours: "",
  });

  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (profile) {
      setFormData({
        wake_up_time: profile.wake_up_time || "",
        sleep_time: profile.sleep_time || "",
        work_start_time: profile.work_start_time || "",
        work_end_time: profile.work_end_time || "",
        work_hours: profile.work_hours || "",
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

    if (!formData.wake_up_time) {
      showError("Please enter your wake-up time.");
      return;
    }

    if (!formData.sleep_time) {
      showError("Please enter your sleep time.");
      return;
    }

    if (!formData.work_start_time) {
      showError("Please enter your work start time.");
      return;
    }

    if (!formData.work_end_time) {
      showError("Please enter your work end time.");
      return;
    }

    if (!formData.work_hours) {
      showError("Please enter your daily work hours.");
      return;
    }

    try {
      setSaving(true);

      const data = await saveTimeWork(formData);

      await showSuccess("Time and work details saved.");

      if (onNext) {
        onNext(data);
      }
    } catch (error) {
      console.error("Time and work error:", error);

      showError(
        error.response?.data?.message ||
          "Failed to save your time and work details."
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <form className="time-work-form" onSubmit={handleSubmit}>

      <div className="time-work-intro">
        <h3>Your daily schedule</h3>
        <p>
          Add your usual routine and work hours.
        </p>
      </div>

      <div className="time-work-grid">

        <div className="time-work-group">
          <label htmlFor="wake_up_time">
            Wake-up Time
          </label>

          <input
            id="wake_up_time"
            type="time"
            name="wake_up_time"
            value={formData.wake_up_time}
            onChange={handleChange}
          />
        </div>


        <div className="time-work-group">
          <label htmlFor="sleep_time">
            Sleep Time
          </label>

          <input
            id="sleep_time"
            type="time"
            name="sleep_time"
            value={formData.sleep_time}
            onChange={handleChange}
          />
        </div>


        <div className="time-work-group">
          <label htmlFor="work_start_time">
            Work Start Time
          </label>

          <input
            id="work_start_time"
            type="time"
            name="work_start_time"
            value={formData.work_start_time}
            onChange={handleChange}
          />
        </div>


        <div className="time-work-group">
          <label htmlFor="work_end_time">
            Work End Time
          </label>

          <input
            id="work_end_time"
            type="time"
            name="work_end_time"
            value={formData.work_end_time}
            onChange={handleChange}
          />
        </div>


        <div className="time-work-group time-work-full">
          <label htmlFor="work_hours">
            Daily Work Hours
          </label>

          <input
            id="work_hours"
            type="number"
            name="work_hours"
            min="0"
            max="24"
            step="0.5"
            value={formData.work_hours}
            onChange={handleChange}
            placeholder="e.g. 8"
          />

          <small>
            Enter the number of hours you usually work each day.
          </small>
        </div>

      </div>


      <div className="time-work-actions">

        <button
          type="button"
          className="time-work-back"
          onClick={onPrevious}
        >
          ← Previous
        </button>

        <button
          type="submit"
          className="time-work-next"
          disabled={saving}
        >
          {saving ? "Saving..." : "Save & Continue →"}
        </button>

      </div>

    </form>
  );
}

export default TimeWork;