import { useEffect, useState } from "react";
import {
  getTasks,
  createTask,
  updateTask,
  deleteTask,
  toggleTaskComplete,
} from "../../../services/tasksService";
import { getGoals } from "../../../services/goalsService";
import { showError, showSuccess, showDeleteConfirm, showToast } from "../../../utils/alerts";
import { Tilt3DCard, Icon3D, EmptyState3D } from "../../../components/Visual3D/Visual3D";
import {
  CheckSquareIcon,
  ClockIcon,
  TargetIcon,
  AnalyticsIcon,
  CalendarIcon,
} from "../../../components/Icons/AppIcons";
import "./TasksPage.css";

function TasksPage() {
  const [tasks, setTasks] = useState([]);
  const [goals, setGoals] = useState([]);
  const [loading, setLoading] = useState(true);

  const [viewFilter, setViewFilter] = useState("all");
  const [priorityFilter, setPriorityFilter] = useState("all");
  const [goalFilter, setGoalFilter] = useState("all");
  const [search, setSearch] = useState("");

  const [modalOpen, setModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    priority: "medium",
    task_date: new Date().toISOString().split("T")[0],
    start_time: "09:00",
    end_time: "10:00",
    goal: "",
    is_completed: false,
  });

  const loadData = async () => {
    try {
      const params = {};
      if (viewFilter !== "all") params.filter = viewFilter;
      if (priorityFilter !== "all") params.priority = priorityFilter;
      if (goalFilter !== "all") params.goal = goalFilter;
      if (search.trim()) params.search = search.trim();

      const [tasksRes, goalsRes] = await Promise.all([
        getTasks(params),
        getGoals("all"),
      ]);
      setTasks(Array.isArray(tasksRes) ? tasksRes : []);
      setGoals(Array.isArray(goalsRes) ? goalsRes : []);
    } catch (err) {
      console.error("Tasks loading error:", err);
      showError("Failed to load tasks.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let active = true;
    const params = {};
    if (viewFilter !== "all") params.filter = viewFilter;
    if (priorityFilter !== "all") params.priority = priorityFilter;
    if (goalFilter !== "all") params.goal = goalFilter;
    if (search.trim()) params.search = search.trim();

    Promise.all([getTasks(params), getGoals("all")])
      .then(([tasksRes, goalsRes]) => {
        if (active) {
          setTasks(Array.isArray(tasksRes) ? tasksRes : []);
          setGoals(Array.isArray(goalsRes) ? goalsRes : []);
        }
      })
      .catch((err) => {
        console.error("Tasks loading error:", err);
        if (active) showError("Failed to load tasks.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [viewFilter, priorityFilter, goalFilter, search]);

  const handleOpenModal = (task = null) => {
    if (task) {
      setEditingTask(task);
      setFormData({
        title: task.title,
        description: task.description || "",
        priority: task.priority || "medium",
        task_date: task.task_date || new Date().toISOString().split("T")[0],
        start_time: task.start_time ? task.start_time.slice(0, 5) : "09:00",
        end_time: task.end_time ? task.end_time.slice(0, 5) : "10:00",
        goal: task.goal || "",
        is_completed: task.is_completed || false,
      });
    } else {
      setEditingTask(null);
      setFormData({
        title: "",
        description: "",
        priority: "medium",
        task_date: new Date().toISOString().split("T")[0],
        start_time: "09:00",
        end_time: "10:00",
        goal: "",
        is_completed: false,
      });
    }
    setModalOpen(true);
  };

  const handleCloseModal = () => {
    setModalOpen(false);
    setEditingTask(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.title.trim()) {
      showError("Please enter a task title.");
      return;
    }

    const payload = {
      ...formData,
      start_time: formData.start_time || null,
      end_time: formData.end_time || null,
      goal: formData.goal ? Number(formData.goal) : null,
    };

    try {
      if (editingTask) {
        await updateTask(editingTask.id, payload);
        await showSuccess("Task updated successfully.");
      } else {
        await createTask(payload);
        await showSuccess("Task created successfully.");
      }
      handleCloseModal();
      loadData();
    } catch (err) {
      console.error("Task save error:", err);
      showError(
        err.response?.data?.detail ||
          err.response?.data?.message ||
          "Failed to save task."
      );
    }
  };

  const handleToggleComplete = async (taskId) => {
    try {
      await toggleTaskComplete(taskId);
      setTasks((prev) =>
        prev.map((t) =>
          t.id === taskId ? { ...t, is_completed: !t.is_completed } : t
        )
      );
      showToast("Task status updated");
      loadData();
    } catch (err) {
      console.error("Task toggle error:", err);
      showError("Failed to update task status.");
    }
  };

  const handleDelete = async (task) => {
    const res = await showDeleteConfirm(
      `"${task.title}"`,
      "This scheduled task will be removed from both your Tasks list and Calendar."
    );
    if (!res.isConfirmed) return;

    try {
      await deleteTask(task.id);
      showToast("Task deleted");
      loadData();
    } catch (err) {
      console.error("Delete task error:", err);
      showError("Failed to delete task.");
    }
  };

  const totalCount = tasks.length;
  const completedCount = tasks.filter((t) => t.is_completed).length;
  const pendingCount = totalCount - completedCount;
  const completionRate =
    totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

  return (
    <div className="tasks-page page-enter">
      {/* Header */}
      <div className="tasks-header-section">
        <div>
          <div className="tasks-eyebrow">PRODUCTIVITY & EXECUTION</div>
          <h1>Task Management</h1>
          <p className="tasks-subtitle">
            Organize, prioritize, and execute daily actions aligned with your life goals.
          </p>
        </div>
        <button
          type="button"
          className="primary-action-btn"
          onClick={() => handleOpenModal()}
        >
          <span>+</span> Add New Task
        </button>
      </div>

      {/* Metrics Row */}
      <div className="tasks-summary-grid">
        <Tilt3DCard className="task-summary-card">
          <Icon3D color="blue" size="md">
            <CheckSquareIcon size={20} />
          </Icon3D>
          <div>
            <span>Total Tasks</span>
            <strong>{totalCount}</strong>
          </div>
        </Tilt3DCard>

        <Tilt3DCard className="task-summary-card">
          <Icon3D color="amber" size="md">
            <ClockIcon size={20} />
          </Icon3D>
          <div>
            <span>Pending</span>
            <strong>{pendingCount}</strong>
          </div>
        </Tilt3DCard>

        <Tilt3DCard className="task-summary-card">
          <Icon3D color="green" size="md">
            <span style={{ fontWeight: 800, fontSize: "17px" }}>✓</span>
          </Icon3D>
          <div>
            <span>Completed</span>
            <strong>{completedCount}</strong>
          </div>
        </Tilt3DCard>

        <Tilt3DCard className="task-summary-card">
          <Icon3D color="purple" size="md">
            <AnalyticsIcon size={20} />
          </Icon3D>
          <div>
            <span>Completion Rate</span>
            <strong>{completionRate}%</strong>
          </div>
        </Tilt3DCard>
      </div>

      {/* Controls & Filters */}
      <div className="tasks-controls-card">
        <div className="tasks-tab-group">
          {[
            { id: "all", label: "All Tasks" },
            { id: "today", label: "Today" },
            { id: "upcoming", label: "Upcoming" },
            { id: "pending", label: "Pending" },
            { id: "completed", label: "Completed" },
          ].map((tab) => (
            <button
              type="button"
              key={tab.id}
              className={`task-tab-btn ${viewFilter === tab.id ? "active" : ""}`}
              onClick={() => setViewFilter(tab.id)}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="tasks-filter-row">
          <div className="task-search-wrapper">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#94A3B8" strokeWidth="2">
              <circle cx="11" cy="11" r="8" />
              <line x1="21" y1="21" x2="16.65" y2="16.65" />
            </svg>
            <input
              type="text"
              placeholder="Search tasks by title or notes..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            {search && (
              <button
                type="button"
                className="clear-search-btn"
                onClick={() => setSearch("")}
              >
                ×
              </button>
            )}
          </div>

          <select
            className="filter-select"
            value={priorityFilter}
            onChange={(e) => setPriorityFilter(e.target.value)}
          >
            <option value="all">All Priorities</option>
            <option value="high">High Priority</option>
            <option value="medium">Medium Priority</option>
            <option value="low">Low Priority</option>
          </select>

          {goals.length > 0 && (
            <select
              className="filter-select"
              value={goalFilter}
              onChange={(e) => setGoalFilter(e.target.value)}
            >
              <option value="all">All Linked Goals</option>
              {goals.map((g) => (
                <option key={g.id} value={g.id}>
                  Goal: {g.title}
                </option>
              ))}
            </select>
          )}
        </div>
      </div>

      {/* Tasks List */}
      <div className="tasks-list-container">
        {loading ? (
          <div className="tasks-card-list">
            {[1, 2, 3].map((i) => (
              <div key={i} className="skeleton-box" style={{ height: "96px" }} />
            ))}
          </div>
        ) : tasks.length === 0 ? (
          <EmptyState3D
            title="No tasks match this view"
            description={
              search || viewFilter !== "all" || priorityFilter !== "all"
                ? "Try clearing active filters or add a new scheduled task."
                : "Create your first scheduled task to organize your day with clarity."
            }
            actionLabel="+ Create First Task"
            onAction={() => handleOpenModal()}
          />
        ) : (
          <div className="tasks-card-list">
            {tasks.map((task) => (
              <div
                key={task.id}
                className={`task-row-card ${
                  task.is_completed ? "completed" : ""
                } priority-${task.priority}`}
              >
                <button
                  type="button"
                  className={`task-check-btn ${task.is_completed ? "checked" : ""}`}
                  onClick={() => handleToggleComplete(task.id)}
                  aria-label={task.is_completed ? "Mark as pending" : "Mark as completed"}
                >
                  {task.is_completed && (
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#FFFFFF" strokeWidth="3">
                      <polyline points="20 6 9 17 4 12" />
                    </svg>
                  )}
                </button>

                <div className="task-main-content">
                  <div className="task-header-line">
                    <h3 className="task-title">{task.title}</h3>
                    <div className="task-badges">
                      <span className={`badge-priority ${task.priority}`}>
                        {task.priority}
                      </span>
                      {task.goal_title && (
                        <span className="badge-goal">
                          <TargetIcon size={12} />
                          <span>{task.goal_title}</span>
                        </span>
                      )}
                    </div>
                  </div>

                  {task.description && (
                    <p className="task-description">{task.description}</p>
                  )}

                  <div className="task-meta-footer">
                    <span className="meta-item">
                      <CalendarIcon size={13} />
                      {task.task_date || "Unscheduled"}
                    </span>

                    {task.start_time && (
                      <span className="meta-item">
                        <ClockIcon size={13} />
                        {task.start_time.slice(0, 5)}
                        {task.end_time ? ` – ${task.end_time.slice(0, 5)}` : ""}
                      </span>
                    )}

                    <span className={`status-pill ${task.is_completed ? "done" : "pending"}`}>
                      {task.is_completed ? "Completed" : "Pending"}
                    </span>
                  </div>
                </div>

                <div className="task-actions-group">
                  <button
                    type="button"
                    className="action-icon-btn edit"
                    onClick={() => handleOpenModal(task)}
                    title="Edit Task"
                  >
                    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M12 20h9" />
                      <path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z" />
                    </svg>
                  </button>
                  <button
                    type="button"
                    className="action-icon-btn delete"
                    onClick={() => handleDelete(task)}
                    title="Delete Task"
                  >
                    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <polyline points="3 6 5 6 21 6" />
                      <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
                    </svg>
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Task Modal */}
      {modalOpen && (
        <div className="task-modal-backdrop" onClick={handleCloseModal}>
          <div className="task-modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="task-modal-header">
              <h2>{editingTask ? "Edit Task" : "Create New Task"}</h2>
              <button type="button" className="close-btn" onClick={handleCloseModal}>
                ×
              </button>
            </div>

            <form onSubmit={handleSubmit} className="task-modal-form">
              <div className="form-group">
                <label>Task Title *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Deep work session on project architecture"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                />
              </div>

              <div className="form-group">
                <label>Description (Optional)</label>
                <textarea
                  rows="3"
                  placeholder="Context, deliverables, or sub-notes..."
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                />
              </div>

              <div className="form-row-2">
                <div className="form-group">
                  <label>Priority</label>
                  <select
                    value={formData.priority}
                    onChange={(e) => setFormData({ ...formData, priority: e.target.value })}
                  >
                    <option value="low">Low Priority</option>
                    <option value="medium">Medium Priority</option>
                    <option value="high">High Priority</option>
                  </select>
                </div>

                <div className="form-group">
                  <label>Link to Goal (Optional)</label>
                  <select
                    value={formData.goal}
                    onChange={(e) => setFormData({ ...formData, goal: e.target.value })}
                  >
                    <option value="">No Goal Linked</option>
                    {goals.map((g) => (
                      <option key={g.id} value={g.id}>
                        {g.title}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="form-row-3">
                <div className="form-group">
                  <label>Task Date *</label>
                  <input
                    type="date"
                    required
                    value={formData.task_date}
                    onChange={(e) => setFormData({ ...formData, task_date: e.target.value })}
                  />
                </div>

                <div className="form-group">
                  <label>Start Time</label>
                  <input
                    type="time"
                    value={formData.start_time}
                    onChange={(e) => setFormData({ ...formData, start_time: e.target.value })}
                  />
                </div>

                <div className="form-group">
                  <label>End Time</label>
                  <input
                    type="time"
                    value={formData.end_time}
                    onChange={(e) => setFormData({ ...formData, end_time: e.target.value })}
                  />
                </div>
              </div>

              <div className="task-modal-actions">
                <button type="button" className="btn-secondary" onClick={handleCloseModal}>
                  Cancel
                </button>
                <button type="submit" className="btn-primary">
                  {editingTask ? "Update Task" : "Create Task"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default TasksPage;
