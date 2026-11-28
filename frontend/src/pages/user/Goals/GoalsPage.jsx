import { useEffect, useState } from "react";
import { getGoals, createGoal, updateGoal, deleteGoal } from "../../../services/goalsService";
import { showError, showSuccess, showDeleteConfirm, showToast } from "../../../utils/alerts";
import { Tilt3DCard, Icon3D, EmptyState3D } from "../../../components/Visual3D/Visual3D";
import { TargetIcon, CalendarIcon, CheckSquareIcon } from "../../../components/Icons/AppIcons";
import goals3dImg from "../../../assets/3d/goals-3d.webp";
import "./GoalsPage.css";

function GoalsPage() {
  const [goals, setGoals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("all");
  const [search, setSearch] = useState("");

  const [modalOpen, setModalOpen] = useState(false);
  const [editingGoal, setEditingGoal] = useState(null);
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    category: "General",
    priority: "medium",
    status: "active",
    target_date: "",
    progress: 0,
  });

  const loadGoals = async () => {
    try {
      const data = await getGoals(filter, search);
      setGoals(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error("Goals error:", error);
      showError("Failed to load goals.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let active = true;
    getGoals(filter, search)
      .then((data) => {
        if (active) setGoals(Array.isArray(data) ? data : []);
      })
      .catch((error) => {
        console.error("Goals error:", error);
        if (active) showError("Failed to load goals.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [filter, search]);

  const handleOpenModal = (goal = null) => {
    if (goal) {
      setEditingGoal(goal);
      setFormData({
        title: goal.title,
        description: goal.description || "",
        category: goal.category || "General",
        priority: goal.priority || "medium",
        status: goal.status || "active",
        target_date: goal.target_date || "",
        progress: goal.progress || 0,
      });
    } else {
      setEditingGoal(null);
      setFormData({
        title: "",
        description: "",
        category: "General",
        priority: "medium",
        status: "active",
        target_date: "",
        progress: 0,
      });
    }
    setModalOpen(true);
  };

  const handleCloseModal = () => {
    setModalOpen(false);
    setEditingGoal(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.title.trim()) {
      showError("Please enter a goal title.");
      return;
    }

    try {
      const payload = {
        ...formData,
        target_date: formData.target_date || null,
      };
      if (editingGoal) {
        await updateGoal(editingGoal.id, payload);
        await showSuccess("Goal updated successfully.");
      } else {
        await createGoal(payload);
        await showSuccess("Goal created successfully.");
      }
      handleCloseModal();
      loadGoals();
    } catch (error) {
      console.error("Goal save error:", error);
      showError(error.response?.data?.message || "Failed to save goal.");
    }
  };

  const handleDelete = async (goal) => {
    const result = await showDeleteConfirm(
      `"${goal.title}"`,
      "Deleting this goal removes it permanently. Linked tasks will remain unlinked."
    );
    if (!result.isConfirmed) return;

    try {
      await deleteGoal(goal.id);
      showToast("Goal deleted");
      loadGoals();
    } catch (error) {
      console.error("Goal delete error:", error);
      showError("Failed to delete goal.");
    }
  };

  const handleQuickProgress = async (goal, newProgress) => {
    try {
      const clamped = Math.max(0, Math.min(100, Number(newProgress)));
      const newStatus = clamped === 100 ? "completed" : goal.status === "completed" ? "active" : goal.status;
      setGoals((prev) =>
        prev.map((g) => (g.id === goal.id ? { ...g, progress: clamped, status: newStatus } : g))
      );
      await updateGoal(goal.id, { progress: clamped, status: newStatus });
      if (clamped === 100) {
        showToast("Milestone reached! Goal completed.");
      }
    } catch (error) {
      console.error("Progress update error:", error);
      loadGoals();
    }
  };

  const activeCount = goals.filter((g) => g.status === "active").length;
  const completedCount = goals.filter((g) => g.status === "completed").length;
  const pausedCount = goals.filter((g) => g.status === "paused").length;
  const avgProgress = goals.length
    ? Math.round(goals.reduce((sum, g) => sum + (Number(g.progress) || 0), 0) / goals.length)
    : 0;

  return (
    <div className="goals-page page-enter">
      {/* Header */}
      <section className="goals-header-section">
        <div>
          <p className="goals-eyebrow">MILESTONES & AMBITIONS</p>
          <h1>Goals Management</h1>
          <p className="goals-subtitle">
            Break bold life visions into measurable milestones with clear timelines.
          </p>
        </div>

        <button
          type="button"
          className="primary-action-btn"
          onClick={() => handleOpenModal()}
        >
          <span>+</span> New Goal
        </button>
      </section>

      {/* Summary Cards */}
      <section className="goals-summary-grid">
        <Tilt3DCard className="summary-pill">
          <Icon3D color="green" size="sm">
            <TargetIcon size={17} />
          </Icon3D>
          <div>
            <span>Active Goals</span>
            <strong>{activeCount}</strong>
          </div>
        </Tilt3DCard>

        <Tilt3DCard className="summary-pill">
          <Icon3D color="blue" size="sm">
            <CheckSquareIcon size={17} />
          </Icon3D>
          <div>
            <span>Completed</span>
            <strong>{completedCount}</strong>
          </div>
        </Tilt3DCard>

        <Tilt3DCard className="summary-pill">
          <Icon3D color="amber" size="sm">
            <CalendarIcon size={17} />
          </Icon3D>
          <div>
            <span>Paused</span>
            <strong>{pausedCount}</strong>
          </div>
        </Tilt3DCard>

        <Tilt3DCard className="summary-pill">
          <Icon3D color="navy" size="sm">
            <span style={{ fontSize: "13px", fontWeight: 800 }}>%</span>
          </Icon3D>
          <div>
            <span>Avg Progress</span>
            <strong>{avgProgress}%</strong>
          </div>
        </Tilt3DCard>
      </section>

      {/* Controls Bar */}
      <section className="goals-controls-bar">
        <div className="filter-tabs">
          {[
            { id: "all", label: "All Goals" },
            { id: "active", label: `Active (${activeCount})` },
            { id: "completed", label: `Completed (${completedCount})` },
            { id: "paused", label: `Paused (${pausedCount})` },
          ].map((tab) => (
            <button
              type="button"
              key={tab.id}
              className={`goal-filter-tab ${filter === tab.id ? "active" : ""}`}
              onClick={() => setFilter(tab.id)}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="search-box">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#94A3B8" strokeWidth="2">
            <circle cx="11" cy="11" r="8" />
            <line x1="21" y1="21" x2="16.65" y2="16.65" />
          </svg>
          <input
            type="text"
            placeholder="Search goals or categories..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </section>

      {/* Content */}
      {loading ? (
        <div className="goals-cards-grid">
          {[1, 2, 3].map((i) => (
            <div key={i} className="skeleton-box" style={{ height: "250px" }} />
          ))}
        </div>
      ) : goals.length === 0 ? (
        <EmptyState3D
          imageSrc={goals3dImg}
          title="No goals found"
          description="Set meaningful life milestones to align your daily tasks and AI recommendations."
          actionLabel="+ Create First Goal"
          onAction={() => handleOpenModal()}
        />
      ) : (
        <div className="goals-cards-grid">
          {goals.map((goal) => (
            <Tilt3DCard key={goal.id} className={`goal-card status-${goal.status}`}>
              <div className="goal-card-top">
                <span className="goal-category">{goal.category || "General"}</span>
                <div className="goal-badges">
                  <span className={`priority-tag ${goal.priority}`}>{goal.priority}</span>
                  <span className={`status-tag ${goal.status}`}>{goal.status}</span>
                </div>
              </div>

              <h3>{goal.title}</h3>
              {goal.description && <p className="goal-desc">{goal.description}</p>}

              {/* Animated Progress */}
              <div className="progress-section">
                <div className="progress-label-row">
                  <span>Progress</span>
                  <strong>{goal.progress}%</strong>
                </div>
                <div className="progress-track">
                  <div
                    className="progress-bar-fill"
                    style={{ width: `${goal.progress}%` }}
                  />
                </div>
                <input
                  type="range"
                  min="0"
                  max="100"
                  step="5"
                  value={goal.progress}
                  onChange={(e) => handleQuickProgress(goal, e.target.value)}
                  className="progress-slider"
                  aria-label={`Adjust progress for ${goal.title}`}
                />
              </div>

              <div className="goal-meta-row">
                <span className="meta-chip">
                  <CalendarIcon size={13} />
                  {goal.target_date ? goal.target_date : "No deadline"}
                </span>
                <span className="meta-chip">
                  <CheckSquareIcon size={13} />
                  {goal.completed_tasks_count || 0}/{goal.tasks_count || 0} tasks
                </span>
              </div>

              <div className="goal-card-actions">
                <button
                  type="button"
                  className="card-action-btn edit"
                  onClick={() => handleOpenModal(goal)}
                >
                  Edit
                </button>
                <button
                  type="button"
                  className="card-action-btn delete"
                  onClick={() => handleDelete(goal)}
                >
                  Delete
                </button>
              </div>
            </Tilt3DCard>
          ))}
        </div>
      )}

      {/* Create / Edit Modal */}
      {modalOpen && (
        <div className="modal-overlay" onClick={handleCloseModal}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>{editingGoal ? "Edit Goal" : "Create New Goal"}</h2>
              <button type="button" className="close-btn" onClick={handleCloseModal}>
                ×
              </button>
            </div>

            <form onSubmit={handleSubmit} className="modal-form">
              <div className="form-group">
                <label>Goal Title *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Master Full-Stack Engineering"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                />
              </div>

              <div className="form-row-2">
                <div className="form-group">
                  <label>Category</label>
                  <input
                    type="text"
                    placeholder="Career, Health, Finance..."
                    value={formData.category}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                  />
                </div>
                <div className="form-group">
                  <label>Priority</label>
                  <select
                    value={formData.priority}
                    onChange={(e) => setFormData({ ...formData, priority: e.target.value })}
                  >
                    <option value="low">Low</option>
                    <option value="medium">Medium</option>
                    <option value="high">High</option>
                  </select>
                </div>
              </div>

              <div className="form-row-2">
                <div className="form-group">
                  <label>Status</label>
                  <select
                    value={formData.status}
                    onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                  >
                    <option value="active">Active</option>
                    <option value="completed">Completed</option>
                    <option value="paused">Paused</option>
                  </select>
                </div>
                <div className="form-group">
                  <label>Target Date</label>
                  <input
                    type="date"
                    value={formData.target_date}
                    onChange={(e) => setFormData({ ...formData, target_date: e.target.value })}
                  />
                </div>
              </div>

              <div className="form-group">
                <label>Description</label>
                <textarea
                  rows="3"
                  placeholder="Key outcomes and execution plan..."
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                />
              </div>

              <div className="form-group">
                <label>Current Progress: {formData.progress}%</label>
                <input
                  type="range"
                  min="0"
                  max="100"
                  value={formData.progress}
                  onChange={(e) => setFormData({ ...formData, progress: Number(e.target.value) })}
                  style={{ accentColor: "#45B653", padding: "6px 0" }}
                />
              </div>

              <div className="modal-actions">
                <button type="button" className="btn-secondary" onClick={handleCloseModal}>
                  Cancel
                </button>
                <button type="submit" className="btn-primary">
                  {editingGoal ? "Save Changes" : "Create Goal"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default GoalsPage;
