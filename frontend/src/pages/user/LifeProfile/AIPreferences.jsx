import { useMemo, useState } from "react";
import { saveAIPreferences } from "../../../services/lifeProfileService";
import { showError, showSuccess } from "../../../utils/alerts";
import { Icon3D } from "../../../components/Visual3D/Visual3D";
import { ZapIcon, SparkleIcon, ActivityIcon } from "../../../components/Icons/AppIcons";
import "./AIPreferences.css";

const AI_MODES = [
  {
    id: "strict",
    title: "Strict Mode",
    badge: "HIGH DISCIPLINE",
    color: "navy",
    shortDesc: "Tightly bounded schedules, strict deadlines, minimal idle gaps.",
    detailDesc: "Gemini enforces structured deep-work intervals and disciplined daily checkpoints.",
  },
  {
    id: "balanced",
    title: "Balanced Mode",
    badge: "RECOMMENDED",
    color: "green",
    shortDesc: "Optimal mix of focused execution, recovery breaks, and breathing room.",
    detailDesc: "Gemini balances productive work sessions with realistic wellness margins.",
  },
  {
    id: "flexible",
    title: "Flexible Mode",
    badge: "ADAPTIVE PACE",
    color: "cyan",
    shortDesc: "Adaptive suggestions with forgiving schedules and light energy buffers.",
    detailDesc: "Gemini builds gentle, stress-free sequences ideal for variable commitments.",
  },
];

function getModeIcon(id) {
  if (id === "strict") return <ZapIcon size={18} />;
  if (id === "balanced") return <SparkleIcon size={18} />;
  return <ActivityIcon size={18} />;
}

function AIPreferences({ profile, onPrevious, onNext }) {
  const [formData, setFormData] = useState(() => ({
    ai_mode: profile?.ai_mode || "",
  }));

  const [saving, setSaving] = useState(false);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const aiModeInfo = useMemo(() => {
    const found = AI_MODES.find((m) => m.id === formData.ai_mode);
    return found || {
      title: "Select an AI Planning Strategy",
      detailDesc: "Choose how rigidly or adaptively Gemini structures your days.",
    };
  }, [formData.ai_mode]);

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!formData.ai_mode) {
      showError("Please select an AI mode.");
      return;
    }

    try {
      setSaving(true);
      const data = await saveAIPreferences(formData);
      await showSuccess("AI preferences saved successfully.");

      if (onNext) {
        onNext(data);
      }
    } catch (error) {
      console.error("AI preferences error:", error);
      showError(
        error.response?.data?.message || "Failed to save your AI preferences."
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <form className="ai-preferences-form" onSubmit={handleSubmit}>
      <div className="ai-preferences-intro">
        <Icon3D color="green" size="md">
          <SparkleIcon size={20} />
        </Icon3D>
        <div>
          <h3>Calibrate your AI Assistant</h3>
          <p>Select how strictly Gemini organizes your schedule and habits.</p>
        </div>
      </div>

      <div className="ai-mode-options">
        {AI_MODES.map((mode) => {
          const isSelected = formData.ai_mode === mode.id;
          return (
            <label
              key={mode.id}
              className={`ai-mode-card mode-${mode.id} ${isSelected ? "selected" : ""}`}
            >
              <input
                type="radio"
                name="ai_mode"
                value={mode.id}
                checked={isSelected}
                onChange={handleChange}
              />

              <div className="mode-card-header-row">
                <Icon3D color={mode.color} size="sm">
                  {getModeIcon(mode.id)}
                </Icon3D>
                <span className="mode-pill-badge">{mode.badge}</span>
              </div>

              <div className="ai-mode-content">
                <h4>{mode.title}</h4>
                <p>{mode.shortDesc}</p>
              </div>

              <div className="ai-mode-selector-dot">
                <span>{isSelected ? "Selected" : "Choose"}</span>
              </div>
            </label>
          );
        })}
      </div>

      {/* Live Preview Banner */}
      <div className="ai-mode-preview">
        <Icon3D color="green" size="sm">
          <SparkleIcon size={16} />
        </Icon3D>
        <div>
          <span>SELECTED AI STRATEGY</span>
          <h4>{aiModeInfo.title}</h4>
          <p>{aiModeInfo.detailDesc}</p>
        </div>
      </div>

      <div className="ai-preferences-actions">
        <button
          type="button"
          className="ai-preferences-back"
          onClick={onPrevious}
        >
          ← Previous
        </button>

        <button
          type="submit"
          className="ai-preferences-finish"
          disabled={saving}
        >
          {saving ? "Saving..." : "Save & Complete Profile ✓"}
        </button>
      </div>
    </form>
  );
}

export default AIPreferences;
