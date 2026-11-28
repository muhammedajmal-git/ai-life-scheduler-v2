import { useEffect, useState } from "react";
import { saveBasicInformation } from "../../../services/lifeProfileService";
import { showError, showSuccess } from "../../../utils/alerts";
import "./BasicInformation.css";

function BasicInformation({ profile, onNext }) {
  const [formData, setFormData] = useState({
    date_of_birth: "",
    occupation: "",
    city: "",
  });

  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (profile) {
      setFormData({
        date_of_birth: profile.date_of_birth || "",
        occupation: profile.occupation || "",
        city: profile.city || "",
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

    if (!formData.date_of_birth) {
      showError("Please enter your date of birth.");
      return;
    }

    if (!formData.occupation.trim()) {
      showError("Please enter your occupation.");
      return;
    }

    if (!formData.city.trim()) {
      showError("Please enter your city.");
      return;
    }

    try {
      setSaving(true);

      const data = await saveBasicInformation(formData);

      await showSuccess("Basic information saved.");

      if (onNext) {
        onNext(data);
      }
    } catch (error) {
      console.error("Basic information error:", error);

      showError(
        error.response?.data?.message ||
          "Failed to save your information."
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <form
      className="basic-information-form"
      onSubmit={handleSubmit}
    >
      <div className="basic-form-intro">
        <h3>Tell us about yourself</h3>
        <p>
          This information helps personalize your daily plan.
        </p>
      </div>

      <div className="basic-form-grid">

        <div className="basic-form-group">
          <label htmlFor="date_of_birth">
            Date of Birth
          </label>

          <input
            id="date_of_birth"
            type="date"
            name="date_of_birth"
            value={formData.date_of_birth}
            onChange={handleChange}
          />
        </div>


        <div className="basic-form-group">
          <label htmlFor="occupation">
            Occupation
          </label>

          <input
            id="occupation"
            type="text"
            name="occupation"
            value={formData.occupation}
            onChange={handleChange}
            placeholder="e.g. Student"
          />
        </div>


        <div className="basic-form-group basic-full-width">
          <label htmlFor="city">
            City
          </label>

          <input
            id="city"
            type="text"
            name="city"
            value={formData.city}
            onChange={handleChange}
            placeholder="Enter your city"
          />
        </div>

      </div>


      <div className="basic-form-actions">
        <button
          type="submit"
          className="basic-next-button"
          disabled={saving}
        >
          {saving ? "Saving..." : "Save & Continue →"}
        </button>
      </div>
    </form>
  );
}

export default BasicInformation;