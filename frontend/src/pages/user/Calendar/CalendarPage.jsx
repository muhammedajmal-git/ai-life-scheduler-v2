import { useEffect, useState } from "react";
import { getCalendarTasks } from "../../../services/calendarService";
import {
  createTask,
  updateTask,
  deleteTask,
  toggleTaskComplete,
} from "../../../services/tasksService";
import { getGoals } from "../../../services/goalsService";
import {
  showError,
  showSuccess,
  showDeleteConfirm,
  showToast,
} from "../../../utils/alerts";
import { ClockIcon, TargetIcon } from "../../../components/Icons/AppIcons";
import "./CalendarPage.css";

const DAYS_OF_WEEK = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const MONTHS = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

function CalendarPage() {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState(
    new Date().toISOString().split("T")[0]
  );
  const [viewMode, setViewMode] = useState("month");
  const [tasks, setTasks] = useState([]);
  const [goals, setGoals] = useState([]);
  const [loading, setLoading] = useState(true);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [taskForm, setTaskForm] = useState({
    title: "",
    description: "",
    priority: "medium",
    task_date: new Date().toISOString().split("T")[0],
    start_time: "09:00",
    end_time: "10:00",
    goal: "",
  });

  const currentYear = currentDate.getFullYear();
  const currentMonthIndex = currentDate.getMonth();

  const loadCalendarData = async () => {
    try {
      const month = String(currentMonthIndex + 1).padStart(2, "0");
      const monthStr = `${currentYear}-${month}`;

      const [calRes, goalsRes] = await Promise.all([
        getCalendarTasks({ month: monthStr }),
        getGoals("all"),
      ]);

      setTasks(calRes.tasks || []);
      setGoals(Array.isArray(goalsRes) ? goalsRes : []);
    } catch (err) {
      console.error("Calendar load error:", err);
      showError("Failed to load calendar events.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let active = true;
    const month = String(currentMonthIndex + 1).padStart(2, "0");
    const monthStr = `${currentYear}-${month}`;

    Promise.all([getCalendarTasks({ month: monthStr }), getGoals("all")])
      .then(([calRes, goalsRes]) => {
        if (active) {
          setTasks(calRes.tasks || []);
          setGoals(Array.isArray(goalsRes) ? goalsRes : []);
        }
      })
      .catch((err) => {
        console.error("Calendar load error:", err);
        if (active) showError("Failed to load calendar events.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [currentYear, currentMonthIndex]);

  const handlePrev = () => {
    const newDate = new Date(currentDate);
    if (viewMode === "month") {
      newDate.setMonth(newDate.getMonth() - 1);
    } else if (viewMode === "week") {
      newDate.setDate(newDate.getDate() - 7);
    } else {
      newDate.setDate(newDate.getDate() - 1);
      setSelectedDate(newDate.toISOString().split("T")[0]);
    }
    setCurrentDate(newDate);
  };

  const handleNext = () => {
    const newDate = new Date(currentDate);
    if (viewMode === "month") {
      newDate.setMonth(newDate.getMonth() + 1);
    } else if (viewMode === "week") {
      newDate.setDate(newDate.getDate() + 7);
    } else {
      newDate.setDate(newDate.getDate() + 1);
      setSelectedDate(newDate.toISOString().split("T")[0]);
    }
    setCurrentDate(newDate);
  };

  const handleToday = () => {
    const now = new Date();
    setCurrentDate(now);
    setSelectedDate(now.toISOString().split("T")[0]);
  };

  const handleOpenCreateModal = (dateStr = null) => {
    const targetDate =
      dateStr || selectedDate || new Date().toISOString().split("T")[0];
    setEditingTask(null);
    setTaskForm({
      title: "",
      description: "",
      priority: "medium",
      task_date: targetDate,
      start_time: "09:00",
      end_time: "10:00",
      goal: "",
    });
    setModalOpen(true);
  };

  const handleOpenEditModal = (task) => {
    setEditingTask(task);
    setTaskForm({
      title: task.title,
      description: task.description || "",
      priority: task.priority || "medium",
      task_date: task.task_date || selectedDate,
      start_time: task.start_time ? task.start_time.slice(0, 5) : "09:00",
      end_time: task.end_time ? task.end_time.slice(0, 5) : "10:00",
      goal: task.goal || "",
    });
    setModalOpen(true);
  };

  const handleSaveTask = async (e) => {
    e.preventDefault();
    if (!taskForm.title.trim()) {
      showError("Please enter a task title.");
      return;
    }

    const payload = {
      ...taskForm,
      start_time: taskForm.start_time || null,
      end_time: taskForm.end_time || null,
      goal: taskForm.goal ? Number(taskForm.goal) : null,
    };

    try {
      if (editingTask) {
        await updateTask(editingTask.id, payload);
        await showSuccess("Scheduled task updated.");
      } else {
        await createTask(payload);
        await showSuccess("Task added to calendar.");
      }
      setModalOpen(false);
      loadCalendarData();
    } catch (err) {
      console.error("Save task error:", err);
      showError(err.response?.data?.message || "Failed to save scheduled task.");
    }
  };

  const handleToggleTask = async (taskId) => {
    try {
      await toggleTaskComplete(taskId);
      setTasks((prev) =>
        prev.map((t) =>
          t.id === taskId ? { ...t, is_completed: !t.is_completed } : t
        )
      );
      showToast("Schedule updated");
    } catch {
      showError("Failed to update task status.");
    }
  };

  const handleDeleteTask = async (task) => {
    const res = await showDeleteConfirm(
      `"${task.title}"`,
      "Removing this event deletes it permanently from your Tasks and Calendar."
    );
    if (!res.isConfirmed) return;
    try {
      await deleteTask(task.id);
      showToast("Scheduled item deleted");
      loadCalendarData();
    } catch {
      showError("Failed to delete task.");
    }
  };

  const getDaysInMonthGrid = () => {
    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();

    const firstDayIndex = new Date(year, month, 1).getDay();
    const totalDaysInMonth = new Date(year, month + 1, 0).getDate();
    const prevMonthDays = new Date(year, month, 0).getDate();

    const grid = [];

    for (let i = firstDayIndex - 1; i >= 0; i--) {
      const dayNum = prevMonthDays - i;
      const prevDate = new Date(year, month - 1, dayNum);
      grid.push({
        dateStr: prevDate.toISOString().split("T")[0],
        dayNum,
        isCurrentMonth: false,
      });
    }

    for (let i = 1; i <= totalDaysInMonth; i++) {
      const localStr = `${year}-${String(month + 1).padStart(2, "0")}-${String(i).padStart(2, "0")}`;
      grid.push({
        dateStr: localStr,
        dayNum: i,
        isCurrentMonth: true,
      });
    }

    const remaining = (7 - (grid.length % 7)) % 7;
    for (let i = 1; i <= remaining; i++) {
      const nextDate = new Date(year, month + 1, i);
      grid.push({
        dateStr: nextDate.toISOString().split("T")[0],
        dayNum: i,
        isCurrentMonth: false,
      });
    }

    return grid;
  };

  const getWeekDays = () => {
    const curr = new Date(currentDate);
    const dayOfWeek = curr.getDay();
    const startOfWeek = new Date(curr);
    startOfWeek.setDate(curr.getDate() - dayOfWeek);

    const weekDays = [];
    for (let i = 0; i < 7; i++) {
      const d = new Date(startOfWeek);
      d.setDate(startOfWeek.getDate() + i);
      const year = d.getFullYear();
      const month = String(d.getMonth() + 1).padStart(2, "0");
      const day = String(d.getDate()).padStart(2, "0");
      weekDays.push({
        dateStr: `${year}-${month}-${day}`,
        dayName: DAYS_OF_WEEK[i],
        dayNum: d.getDate(),
      });
    }
    return weekDays;
  };

  const tasksForSelectedDate = tasks.filter((t) => t.task_date === selectedDate);
  const todayStr = new Date().toISOString().split("T")[0];

  return (
    <div className="calendar-page page-enter">
      {/* Header */}
      <div className="cal-header-bar">
        <div>
          <div className="cal-eyebrow">TIME BLOCKING & AGENDA</div>
          <h1>
            {MONTHS[currentDate.getMonth()]} {currentDate.getFullYear()}
          </h1>
          <p className="cal-subtitle">
            Visualize tasks across month, week, and daily time-block timelines.
          </p>
        </div>

        <div className="cal-top-actions">
          <div className="cal-nav-buttons">
            <button type="button" className="nav-arrow-btn" onClick={handlePrev} aria-label="Previous period">
              ‹
            </button>
            <button type="button" className="btn-today" onClick={handleToday}>
              Today
            </button>
            <button type="button" className="nav-arrow-btn" onClick={handleNext} aria-label="Next period">
              ›
            </button>
          </div>

          <div className="view-mode-toggle">
            {["month", "week", "day"].map((mode) => (
              <button
                type="button"
                key={mode}
                className={`mode-btn ${viewMode === mode ? "active" : ""}`}
                onClick={() => setViewMode(mode)}
              >
                {mode.charAt(0).toUpperCase() + mode.slice(1)}
              </button>
            ))}
          </div>

          <button
            type="button"
            className="primary-action-btn"
            onClick={() => handleOpenCreateModal()}
          >
            + Schedule Task
          </button>
        </div>
      </div>

      {/* Main Calendar + Drawer */}
      <div className="calendar-layout-wrapper">
        <div className="calendar-main-view">
          {loading ? (
            <div style={{ padding: "24px" }}>
              <div className="skeleton-box" style={{ height: "460px" }} />
            </div>
          ) : viewMode === "month" ? (
            <div className="month-grid-container">
              <div className="month-weekdays-header">
                {DAYS_OF_WEEK.map((day) => (
                  <div key={day} className="weekday-name">
                    {day}
                  </div>
                ))}
              </div>

              <div className="month-days-cells">
                {getDaysInMonthGrid().map((cell, idx) => {
                  const dayTasks = tasks.filter(
                    (t) => t.task_date === cell.dateStr
                  );
                  const isToday = cell.dateStr === todayStr;
                  const isSelected = cell.dateStr === selectedDate;

                  return (
                    <div
                      key={idx}
                      className={`calendar-day-cell ${
                        cell.isCurrentMonth ? "in-month" : "out-month"
                      } ${isToday ? "today" : ""} ${isSelected ? "selected" : ""}`}
                      onClick={() => setSelectedDate(cell.dateStr)}
                    >
                      <div className="cell-day-number">
                        <span>{cell.dayNum}</span>
                        {dayTasks.length > 0 && (
                          <span className="task-count-bubble">
                            {dayTasks.length}
                          </span>
                        )}
                      </div>

                      <div className="cell-tasks-snippets">
                        {dayTasks.slice(0, 3).map((task) => (
                          <div
                            key={task.id}
                            className={`mini-task-chip priority-${task.priority} ${
                              task.is_completed ? "done" : ""
                            }`}
                            title={task.title}
                          >
                            <span className="chip-dot" />
                            <span className="chip-title">{task.title}</span>
                          </div>
                        ))}
                        {dayTasks.length > 3 && (
                          <div className="more-tasks-indicator">
                            +{dayTasks.length - 3} more
                          </div>
                        )}
                      </div>

                      {dayTasks.length > 0 && (
                        <div className="mobile-day-dots" aria-hidden="true">
                          {dayTasks.slice(0, 4).map((task) => (
                            <span
                              key={task.id}
                              className={`m-dot priority-${task.priority} ${
                                task.is_completed ? "done" : ""
                              }`}
                            />
                          ))}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          ) : viewMode === "week" ? (
            <div className="week-grid-container">
              {getWeekDays().map((day) => {
                const dayTasks = tasks.filter(
                  (t) => t.task_date === day.dateStr
                );
                const isToday = day.dateStr === todayStr;
                const isSelected = day.dateStr === selectedDate;

                return (
                  <div
                    key={day.dateStr}
                    className={`week-day-column ${isToday ? "today" : ""} ${
                      isSelected ? "selected" : ""
                    }`}
                    onClick={() => setSelectedDate(day.dateStr)}
                  >
                    <div className="week-column-header">
                      <span className="week-day-title">{day.dayName}</span>
                      <span className="week-day-digit">{day.dayNum}</span>
                    </div>

                    <div className="week-column-tasks">
                      {dayTasks.map((task) => (
                        <div
                          key={task.id}
                          className={`week-task-card priority-${task.priority} ${
                            task.is_completed ? "done" : ""
                          }`}
                        >
                          <div className="week-task-time">
                            {task.start_time
                              ? task.start_time.slice(0, 5)
                              : "All Day"}
                          </div>
                          <div className="week-task-name">{task.title}</div>
                        </div>
                      ))}
                      <button
                        type="button"
                        className="quick-add-week-btn"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleOpenCreateModal(day.dateStr);
                        }}
                      >
                        + Add
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="day-timeline-container">
              <div className="day-timeline-header">
                <h2>{selectedDate}</h2>
                <span>
                  {tasksForSelectedDate.length} scheduled item
                  {tasksForSelectedDate.length !== 1 ? "s" : ""}
                </span>
              </div>

              {tasksForSelectedDate.length === 0 ? (
                <div className="day-empty-timeline">
                  <p>No time blocks scheduled for this date.</p>
                  <button
                    type="button"
                    className="primary-action-btn"
                    onClick={() => handleOpenCreateModal(selectedDate)}
                  >
                    + Schedule for {selectedDate}
                  </button>
                </div>
              ) : (
                <div className="timeline-items-list">
                  {tasksForSelectedDate.map((task) => (
                    <div
                      key={task.id}
                      className={`timeline-item-card priority-${task.priority} ${
                        task.is_completed ? "done" : ""
                      }`}
                    >
                      <div className="timeline-time-col">
                        <strong>
                          {task.start_time ? task.start_time.slice(0, 5) : "Anytime"}
                        </strong>
                        <span>
                          {task.end_time ? task.end_time.slice(0, 5) : ""}
                        </span>
                      </div>
                      <div className="timeline-details-col">
                        <h3>{task.title}</h3>
                        {task.description && <p>{task.description}</p>}
                        {task.goal_title && (
                          <span className="timeline-goal-badge">
                            <TargetIcon size={11} /> {task.goal_title}
                          </span>
                        )}
                      </div>
                      <button
                        type="button"
                        className={`check-toggle-btn ${
                          task.is_completed ? "checked" : ""
                        }`}
                        onClick={() => handleToggleTask(task.id)}
                      >
                        {task.is_completed ? "Completed" : "Mark Done"}
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Selected Date Agenda Drawer */}
        <div className="calendar-side-panel">
          <div className="side-panel-header">
            <div>
              <h3>SELECTED AGENDA</h3>
              <div className="selected-date-badge">{selectedDate}</div>
            </div>
            <button
              type="button"
              className="quick-add-btn"
              onClick={() => handleOpenCreateModal(selectedDate)}
              title="Schedule task on this date"
            >
              +
            </button>
          </div>

          <div className="side-panel-tasks-list">
            {tasksForSelectedDate.length === 0 ? (
              <div className="side-panel-empty">
                <ClockIcon size={28} />
                <p>No events scheduled for {selectedDate}</p>
                <button
                  type="button"
                  className="btn-outline-small"
                  onClick={() => handleOpenCreateModal(selectedDate)}
                >
                  + Schedule Event
                </button>
              </div>
            ) : (
              tasksForSelectedDate.map((task) => (
                <div
                  key={task.id}
                  className={`side-task-card priority-${task.priority} ${
                    task.is_completed ? "completed" : ""
                  }`}
                >
                  <div className="side-task-top">
                    <button
                      type="button"
                      className={`mini-checkbox ${
                        task.is_completed ? "active" : ""
                      }`}
                      onClick={() => handleToggleTask(task.id)}
                    >
                      {task.is_completed ? "✓" : ""}
                    </button>
                    <span className="side-task-title">{task.title}</span>
                  </div>

                  <div className="side-task-meta">
                    {task.start_time && (
                      <span className="time-tag">
                        <ClockIcon size={11} /> {task.start_time.slice(0, 5)}
                        {task.end_time ? ` – ${task.end_time.slice(0, 5)}` : ""}
                      </span>
                    )}
                    <span className={`priority-tag ${task.priority}`}>
                      {task.priority}
                    </span>
                  </div>

                  <div className="side-task-actions">
                    <button
                      type="button"
                      className="text-action-btn"
                      onClick={() => handleOpenEditModal(task)}
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      className="text-action-btn delete"
                      onClick={() => handleDeleteTask(task)}
                    >
                      Delete
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Modal */}
      {modalOpen && (
        <div className="cal-modal-backdrop" onClick={() => setModalOpen(false)}>
          <div className="cal-modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="cal-modal-header">
              <h2>{editingTask ? "Edit Scheduled Task" : "Schedule Task"}</h2>
              <button
                type="button"
                className="close-btn"
                onClick={() => setModalOpen(false)}
              >
                ×
              </button>
            </div>

            <form onSubmit={handleSaveTask} className="cal-modal-form">
              <div className="form-group">
                <label>Task Title *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Deep focus sprint"
                  value={taskForm.title}
                  onChange={(e) =>
                    setTaskForm({ ...taskForm, title: e.target.value })
                  }
                />
              </div>

              <div className="form-group">
                <label>Notes</label>
                <textarea
                  rows="2"
                  placeholder="Agenda or goals..."
                  value={taskForm.description}
                  onChange={(e) =>
                    setTaskForm({ ...taskForm, description: e.target.value })
                  }
                />
              </div>

              <div className="form-row-2">
                <div className="form-group">
                  <label>Task Date *</label>
                  <input
                    type="date"
                    required
                    value={taskForm.task_date}
                    onChange={(e) =>
                      setTaskForm({ ...taskForm, task_date: e.target.value })
                    }
                  />
                </div>

                <div className="form-group">
                  <label>Priority</label>
                  <select
                    value={taskForm.priority}
                    onChange={(e) =>
                      setTaskForm({ ...taskForm, priority: e.target.value })
                    }
                  >
                    <option value="low">Low</option>
                    <option value="medium">Medium</option>
                    <option value="high">High</option>
                  </select>
                </div>
              </div>

              <div className="form-row-2">
                <div className="form-group">
                  <label>Start Time</label>
                  <input
                    type="time"
                    value={taskForm.start_time}
                    onChange={(e) =>
                      setTaskForm({ ...taskForm, start_time: e.target.value })
                    }
                  />
                </div>

                <div className="form-group">
                  <label>End Time</label>
                  <input
                    type="time"
                    value={taskForm.end_time}
                    onChange={(e) =>
                      setTaskForm({ ...taskForm, end_time: e.target.value })
                    }
                  />
                </div>
              </div>

              <div className="form-group">
                <label>Link to Goal (Optional)</label>
                <select
                  value={taskForm.goal}
                  onChange={(e) =>
                    setTaskForm({ ...taskForm, goal: e.target.value })
                  }
                >
                  <option value="">No Goal</option>
                  {goals.map((g) => (
                    <option key={g.id} value={g.id}>
                      {g.title}
                    </option>
                  ))}
                </select>
              </div>

              <div className="cal-modal-actions">
                <button
                  type="button"
                  className="btn-secondary"
                  onClick={() => setModalOpen(false)}
                >
                  Cancel
                </button>
                <button type="submit" className="btn-primary">
                  {editingTask ? "Save Changes" : "Schedule Task"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default CalendarPage;
