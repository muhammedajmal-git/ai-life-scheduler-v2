import { useEffect, useState } from "react";
import {
  getHabits,
  createHabit,
  updateHabit,
  deleteHabit,
  completeHabit,
} from "../../../services/habitsService";
import { showError, showSuccess, showDeleteConfirm, showToast } from "../../../utils/alerts";
import { Tilt3DCard, Icon3D, EmptyState3D } from "../../../components/Visual3D/Visual3D";
import { FlameIcon, TrophyIcon, CalendarIcon, ZapIcon } from "../../../components/Icons/AppIcons";
import "./HabitsPage.css";

function HabitsPage() {
  const [habits, setHabits] = useState([]);
  const [loading, setLoading] = useState(true);
  const [frequencyFilter, setFrequencyFilter] = useState("all");
  const [search, setSearch] = useState("");

  const [modalOpen, setModalOpen] = useState(false);
  const [editingHabit, setEditingHabit] = useState(null);
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    frequency: "daily",
    target_days: 7,
    is_active: true,
  });

  const todayStr = new Date().toISOString().split("T")[0];

  const loadHabits = async () => {
    try {
      const data = await getHabits();
      setHabits(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error("Habits error:", err);
      showError("Failed to load habits.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let active = true;
    getHabits()
      .then((data) => {
        if (active) setHabits(Array.isArray(data) ? data : []);
      })
      .catch((err) => {
        console.error("Habits error:", err);
        if (active) showError("Failed to load habits.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const handleOpenModal = (habit = null) => {
    if (habit) {
      setEditingHabit(habit);
      setFormData({
        title: habit.title,
        description: habit.description || "",
        frequency: habit.frequency || "daily",
        target_days: habit.target_days || 7,
        is_active: habit.is_active !== undefined ? habit.is_active : true,
      });
    } else {
      setEditingHabit(null);
      setFormData({
        title: "",
        description: "",
        frequency: "daily",
        target_days: 7,
        is_active: true,
      });
    }
    setModalOpen(true);
  };

  const handleCloseModal = () => {
    setModalOpen(false);
    setEditingHabit(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.title.trim()) {
      showError("Please enter a habit title.");
      return;
    }

    try {
      if (editingHabit) {
        await updateHabit(editingHabit.id, formData);
        await showSuccess("Habit updated successfully.");
      } else {
        await createHabit(formData);
        await showSuccess("Habit created successfully.");
      }
      handleCloseModal();
      loadHabits();
    } catch (err) {
      console.error("Save habit error:", err);
      showError(err.response?.data?.message || "Failed to save habit.");
    }
  };

  const handleCheckin = async (habit) => {
    const isDoneToday = habit.last_completed_date === todayStr;
    if (isDoneToday) {
      showToast(`"${habit.title}" already checked in today!`, "info");
      return;
    }

    try {
      await completeHabit(habit.id);
      showToast(`Streak updated for "${habit.title}"!`);
      loadHabits();
    } catch (err) {
      console.error("Check-in habit error:", err);
      showError(
        err.response?.data?.error ||
          err.response?.data?.message ||
          "Failed to record habit check-in."
      );
    }
  };

  const handleDelete = async (habit) => {
    const res = await showDeleteConfirm(
      `"${habit.title}"`,
      "Deleting this habit permanently clears its current and longest streak history."
    );
    if (!res.isConfirmed) return;

    try {
      await deleteHabit(habit.id);
      showToast("Habit deleted");
      loadHabits();
    } catch (err) {
      console.error("Delete habit error:", err);
      showError("Failed to delete habit.");
    }
  };

  const filteredHabits = habits.filter((h) => {
    const matchFreq =
      frequencyFilter === "all" || h.frequency === frequencyFilter;
    const matchSearch =
      !search.trim() ||
      h.title.toLowerCase().includes(search.toLowerCase()) ||
      (h.description &&
        h.description.toLowerCase().includes(search.toLowerCase()));
    return matchFreq && matchSearch;
  });

  const activeHabits = habits.filter((h) => h.is_active).length;
  const completedTodayCount = habits.filter(
    (h) => h.last_completed_date === todayStr
  ).length;
  const maxStreak = habits.reduce(
    (max, h) => Math.max(max, h.longest_streak || 0),
    0
  );
  const consistencyPct =
    activeHabits > 0
      ? Math.round((completedTodayCount / activeHabits) * 100)
      : 0;

  return (
    <div className="habits-page page-enter">
      {/* Header */}
      <div className="habits-header-section">
        <div>
          <div className="habits-eyebrow">ROUTINE & DISCIPLINE</div>
          <h1>Habits & Consistency</h1>
          <p className="habits-subtitle">
            Build compounding momentum with daily check-ins, active streaks, and milestone targets.
          </p>
        </div>
        <button
          type="button"
          className="primary-action-btn"
          onClick={() => handleOpenModal()}
        >
          <span>+</span> Add New Habit
        </button>
      </div>

      {/* Stat Cards */}
      <div className="habits-summary-grid">
        <Tilt3DCard className="habit-stat-card">
          <Icon3D color="amber" size="md">
            <FlameIcon size={21} />
          </Icon3D>
          <div>
            <span>Done Today</span>
            <strong>
              {completedTodayCount} / {activeHabits}
            </strong>
          </div>
        </Tilt3DCard>

        <Tilt3DCard className="habit-stat-card">
          <Icon3D color="green" size="md">
            <TrophyIcon size={21} />
          </Icon3D>
          <div>
            <span>Longest Streak</span>
            <strong>{maxStreak} Days</strong>
          </div>
        </Tilt3DCard>

        <Tilt3DCard className="habit-stat-card">
          <Icon3D color="blue" size="md">
            <CalendarIcon size={21} />
          </Icon3D>
          <div>
            <span>Active Habits</span>
            <strong>{activeHabits}</strong>
          </div>
        </Tilt3DCard>

        <Tilt3DCard className="habit-stat-card">
          <Icon3D color="navy" size="md">
            <ZapIcon size={21} />
          </Icon3D>
          <div>
            <span>Today's Consistency</span>
            <strong>{consistencyPct}%</strong>
          </div>
        </Tilt3DCard>
      </div>

      {/* Controls Bar */}
      <div className="habits-controls-bar">
        <div className="habit-filter-tabs">
          {[
            { id: "all", label: "All Habits" },
            { id: "daily", label: "Daily" },
            { id: "weekly", label: "Weekly" },
          ].map((tab) => (
            <button
              type="button"
              key={tab.id}
              className={`habit-tab-btn ${frequencyFilter === tab.id ? "active" : ""}`}
              onClick={() => setFrequencyFilter(tab.id)}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="habit-search-wrapper">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#94A3B8" strokeWidth="2">
            <circle cx="11" cy="11" r="8" />
            <line x1="21" y1="21" x2="16.65" y2="16.65" />
          </svg>
          <input
            type="text"
            placeholder="Search habits..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          {search && (
            <button type="button" className="clear-btn" onClick={() => setSearch("")}>
              ×
            </button>
          )}
        </div>
      </div>

      {/* Habits Grid */}
      <div className="habits-content-area">
        {loading ? (
          <div className="habits-cards-grid">
            {[1, 2, 3].map((n) => (
              <div key={n} className="skeleton-box" style={{ height: "280px" }} />
            ))}
          </div>
        ) : filteredHabits.length === 0 ? (
          <EmptyState3D
            title="No habits configured yet"
            description="Create a daily or weekly habit to track consecutive streaks and build lasting discipline."
            actionLabel="+ Create First Habit"
            onAction={() => handleOpenModal()}
          />
        ) : (
          <div className="habits-cards-grid">
            {filteredHabits.map((habit) => {
              const isDoneToday = habit.last_completed_date === todayStr;
              const targetDays = habit.target_days || 7;
              const currentStreak = habit.current_streak || 0;
              const progressPct = Math.min(
                100,
                Math.round((currentStreak / targetDays) * 100)
              );

              // Rolling 7-day indicator pills derived cleanly from actual streak count
              const filledDots = Math.min(7, currentStreak);

              return (
                <Tilt3DCard
                  key={habit.id}
                  className={`habit-card ${isDoneToday ? "checked-today" : ""} ${
                    !habit.is_active ? "inactive" : ""
                  }`}
                >
                  <div className="habit-card-header">
                    <div className="habit-type-badge">
                      <span className={`freq-tag ${habit.frequency}`}>
                        {habit.frequency.toUpperCase()}
                      </span>
                      {!habit.is_active && (
                        <span className="inactive-tag">Paused</span>
                      )}
                    </div>

                    <div className="habit-actions-top">
                      <button
                        type="button"
                        className="habit-icon-btn"
                        onClick={() => handleOpenModal(habit)}
                        title="Edit Habit"
                      >
                        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                          <path d="M12 20h9" />
                          <path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z" />
                        </svg>
                      </button>
                      <button
                        type="button"
                        className="habit-icon-btn delete"
                        onClick={() => handleDelete(habit)}
                        title="Delete Habit"
                      >
                        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                          <polyline points="3 6 5 6 21 6" />
                          <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
                        </svg>
                      </button>
                    </div>
                  </div>

                  <h3 className="habit-card-title">{habit.title}</h3>
                  {habit.description && (
                    <p className="habit-card-desc">{habit.description}</p>
                  )}

                  {/* 3D Streak Pills */}
                  <div className="habit-streak-display">
                    <div className="streak-pill current">
                      <Icon3D color="amber" size="sm">
                        <FlameIcon size={16} />
                      </Icon3D>
                      <div>
                        <strong>{currentStreak}d</strong>
                        <span className="label">Current Streak</span>
                      </div>
                    </div>

                    <div className="streak-pill best">
                      <Icon3D color="green" size="sm">
                        <TrophyIcon size={16} />
                      </Icon3D>
                      <div>
                        <strong>{habit.longest_streak || 0}d</strong>
                        <span className="label">Best Record</span>
                      </div>
                    </div>
                  </div>

                  {/* Weekly Rolling Streak Visual Strip */}
                  <div className="habit-calendar-strip">
                    <div className="strip-label-row">
                      <span>7-Day Streak Chain</span>
                      <span>
                        {filledDots}/{targetDays}d target
                      </span>
                    </div>
                    <div className="strip-dots-row">
                      {Array.from({ length: 7 }).map((_, idx) => (
                        <div
                          key={idx}
                          className={`streak-dot ${
                            idx < filledDots ? "active" : ""
                          }`}
                        />
                      ))}
                    </div>
                  </div>

                  {/* Target Bar */}
                  <div className="habit-target-progress">
                    <div className="target-progress-labels">
                      <span>Target Progress</span>
                      <span>{progressPct}%</span>
                    </div>
                    <div className="target-progress-bar-bg">
                      <div
                        className="target-progress-bar-fill"
                        style={{ width: `${progressPct}%` }}
                      />
                    </div>
                  </div>

                  {/* Check-in Button */}
                  <button
                    type="button"
                    className={`habit-checkin-btn ${
                      isDoneToday ? "completed" : ""
                    }`}
                    onClick={() => handleCheckin(habit)}
                    disabled={!habit.is_active}
                  >
                    {isDoneToday ? (
                      <>
                        <span>✓</span>
                        <span>Completed Today</span>
                      </>
                    ) : (
                      <>
                        <FlameIcon size={16} />
                        <span>Check In Today</span>
                      </>
                    )}
                  </button>
                </Tilt3DCard>
              );
            })}
          </div>
        )}
      </div>

      {/* Modal */}
      {modalOpen && (
        <div className="habit-modal-backdrop" onClick={handleCloseModal}>
          <div className="habit-modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="habit-modal-header">
              <h2>{editingHabit ? "Edit Habit" : "Create New Habit"}</h2>
              <button type="button" className="close-btn" onClick={handleCloseModal}>
                ×
              </button>
            </div>

            <form onSubmit={handleSubmit} className="habit-modal-form">
              <div className="form-group">
                <label>Habit Name *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Morning Meditation & Breathwork"
                  value={formData.title}
                  onChange={(e) =>
                    setFormData({ ...formData, title: e.target.value })
                  }
                />
              </div>

              <div className="form-group">
                <label>Description & Cue</label>
                <textarea
                  rows="3"
                  placeholder="Why does this ritual matter? When do you perform it?"
                  value={formData.description}
                  onChange={(e) =>
                    setFormData({ ...formData, description: e.target.value })
                  }
                />
              </div>

              <div className="form-row-2">
                <div className="form-group">
                  <label>Frequency</label>
                  <select
                    value={formData.frequency}
                    onChange={(e) =>
                      setFormData({ ...formData, frequency: e.target.value })
                    }
                  >
                    <option value="daily">Daily Habit</option>
                    <option value="weekly">Weekly Habit</option>
                  </select>
                </div>

                <div className="form-group">
                  <label>Target Days (1–7)</label>
                  <input
                    type="number"
                    min="1"
                    max="7"
                    value={formData.target_days}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        target_days: Math.max(1, Math.min(7, Number(e.target.value))),
                      })
                    }
                  />
                </div>
              </div>

              <div className="form-checkbox-group">
                <label className="checkbox-label">
                  <input
                    type="checkbox"
                    checked={formData.is_active}
                    onChange={(e) =>
                      setFormData({ ...formData, is_active: e.target.checked })
                    }
                  />
                  <span>Habit is active</span>
                </label>
              </div>

              <div className="habit-modal-actions">
                <button
                  type="button"
                  className="btn-secondary"
                  onClick={handleCloseModal}
                >
                  Cancel
                </button>
                <button type="submit" className="btn-primary">
                  {editingHabit ? "Save Changes" : "Start Habit"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default HabitsPage;
