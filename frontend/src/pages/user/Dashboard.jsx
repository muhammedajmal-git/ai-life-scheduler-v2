import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { getDashboardSummary } from "../../services/dashboardService";
import { toggleTaskComplete } from "../../services/tasksService";
import { addWaterGlass } from "../../services/healthService";
import { showError, showToast } from "../../utils/alerts";
import { Tilt3DCard, Icon3D, AIOrb3D, EmptyState3D } from "../../components/Visual3D/Visual3D";
import {
  TargetIcon,
  CheckSquareIcon,
  FlameIcon,
  DropletIcon,
  SparkleIcon,
  HealthIcon,
  ClockIcon,
  ActivityIcon,
} from "../../components/Icons/AppIcons";
import goals3dImg from "../../assets/3d/goals-3d.webp";
import "./Dashboard.css";

function Dashboard() {
  const navigate = useNavigate();
  const { user } = useAuth();

  const [dashboard, setDashboard] = useState(null);
  const [loading, setLoading] = useState(true);

  const formattedDate = new Date().toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
  });

  const loadDashboard = async () => {
    try {
      const data = await getDashboardSummary();
      setDashboard(data);
    } catch (error) {
      console.error("Dashboard error:", error);
      showError(
        error.response?.data?.message || "Failed to load dashboard."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let active = true;
    getDashboardSummary()
      .then((data) => {
        if (active) setDashboard(data);
      })
      .catch((error) => {
        console.error("Dashboard error:", error);
        if (active) {
          showError(
            error.response?.data?.message || "Failed to load dashboard."
          );
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const handleToggleTask = async (taskId) => {
    try {
      await toggleTaskComplete(taskId);
      showToast("Task status updated");
      loadDashboard();
    } catch {
      showError("Failed to update task.");
    }
  };

  const handleQuickAddWater = async (e) => {
    e?.stopPropagation();
    try {
      await addWaterGlass(1);
      showToast("+1 glass of water logged");
      loadDashboard();
    } catch {
      showError("Failed to log water.");
    }
  };

  if (loading) {
    return (
      <div className="dashboard-skeleton-grid page-enter">
        <div className="skeleton-box" style={{ height: "146px" }} />
        <div className="dashboard-stats">
          {[1, 2, 3, 4].map((n) => (
            <div key={n} className="skeleton-box" style={{ height: "108px" }} />
          ))}
        </div>
        <div className="dashboard-content">
          <div className="skeleton-box" style={{ height: "320px" }} />
          <div className="skeleton-box" style={{ height: "320px" }} />
        </div>
      </div>
    );
  }

  const todayTasks = dashboard?.today_tasks || [];
  const upcomingTasks = dashboard?.upcoming_tasks || [];
  const activeGoals = dashboard?.active_goals || [];
  const recentActivities = dashboard?.recent_activities || [];
  const greetingName = user?.first_name || user?.username || "There";

  return (
    <div className="dashboard-page page-enter">
      {/* Premium Dark Hero Banner */}
      <section className="dashboard-hero-banner">
        <div className="hero-banner-content">
          <div className="hero-date-pill">
            <span className="pulse-dot" />
            <span>{formattedDate}</span>
          </div>
          <h1>Good day, {greetingName}</h1>
          <p className="dashboard-subtitle">
            Stay aligned with your top goals, active streak, and daily energy plan.
          </p>
        </div>

        <div className="hero-banner-actions">
          <div className="hero-mini-orb">
            <AIOrb3D compact />
          </div>
          <button
            type="button"
            className="ai-planner-button"
            onClick={() => navigate("/ai-planner")}
          >
            <SparkleIcon size={17} />
            <span>Ask AI Planner</span>
          </button>
        </div>
      </section>

      {/* 3D Interactive KPI Stat Cards */}
      <section className="dashboard-stats">
        <Tilt3DCard
          className="stat-card stat-goals"
          onClick={() => navigate("/goals")}
        >
          <Icon3D color="green" size="md">
            <TargetIcon size={21} />
          </Icon3D>
          <div className="stat-card-body">
            <p>Active Goals</p>
            <h3>{dashboard?.goals_count ?? 0}</h3>
            <span>Ongoing targets</span>
          </div>
        </Tilt3DCard>

        <Tilt3DCard
          className="stat-card stat-tasks"
          onClick={() => navigate("/tasks")}
        >
          <Icon3D color="blue" size="md">
            <CheckSquareIcon size={21} />
          </Icon3D>
          <div className="stat-card-body">
            <p>Today's Tasks</p>
            <h3>{dashboard?.tasks_count ?? 0}</h3>
            <span>{dashboard?.completed_tasks ?? 0} completed</span>
          </div>
        </Tilt3DCard>

        <Tilt3DCard
          className="stat-card stat-streak"
          onClick={() => navigate("/habits")}
        >
          <Icon3D color="amber" size="md">
            <FlameIcon size={21} />
          </Icon3D>
          <div className="stat-card-body">
            <p>Current Streak</p>
            <h3>{dashboard?.streak ?? 0}</h3>
            <span>Days consistent</span>
          </div>
        </Tilt3DCard>

        <Tilt3DCard
          className="stat-card stat-water"
          onClick={() => navigate("/health")}
        >
          <Icon3D color="cyan" size="md">
            <DropletIcon size={21} />
          </Icon3D>
          <div className="stat-card-body">
            <div className="stat-title-row">
              <p>Water Intake</p>
              <button
                type="button"
                className="quick-water-pill"
                onClick={handleQuickAddWater}
                title="Add 1 glass"
              >
                +1 Glass
              </button>
            </div>
            <h3>{dashboard?.water_today ?? 0}</h3>
            <span>Glasses today</span>
          </div>
        </Tilt3DCard>
      </section>

      {/* Main Content Row 1: Today's Tasks & Quick Actions */}
      <section className="dashboard-content">
        {/* Today's Tasks */}
        <div className="dashboard-panel tasks-panel">
          <div className="panel-header">
            <div>
              <h2>Today's Tasks</h2>
              <p>Execute your scheduled priorities.</p>
            </div>
            <button
              type="button"
              onClick={() => navigate("/tasks")}
              className="view-all-button"
            >
              Manage all →
            </button>
          </div>

          <div className="tasks-list">
            {todayTasks.length > 0 ? (
              todayTasks.map((task) => (
                <div
                  className={`dashboard-task ${task.is_completed ? "completed" : ""}`}
                  key={task.id}
                >
                  <button
                    type="button"
                    className="task-check"
                    onClick={() => handleToggleTask(task.id)}
                    aria-label={task.is_completed ? "Mark pending" : "Mark completed"}
                  >
                    {task.is_completed ? "✓" : ""}
                  </button>

                  <div className="task-details">
                    <h4>{task.title}</h4>
                    <div className="task-submeta">
                      <span className={`priority-badge ${task.priority}`}>
                        {task.priority}
                      </span>
                      {task.start_time && (
                        <span className="task-time-chip">
                          <ClockIcon size={12} /> {task.start_time.slice(0, 5)}
                        </span>
                      )}
                    </div>
                  </div>

                  <span className={`task-status-badge ${task.is_completed ? "done" : "pending"}`}>
                    {task.is_completed ? "Done" : "Pending"}
                  </span>
                </div>
              ))
            ) : (
              <EmptyState3D
                title="No tasks scheduled for today"
                description="Create tasks or let AI synthesize your daily schedule."
                actionLabel="+ Add Task"
                onAction={() => navigate("/tasks")}
              />
            )}
          </div>
        </div>

        {/* Quick Actions */}
        <div className="dashboard-panel quick-panel">
          <div className="panel-header">
            <div>
              <h2>Quick Actions</h2>
              <p>Fast shortcuts across your life system.</p>
            </div>
          </div>

          <div className="quick-actions">
            <button
              type="button"
              onClick={() => navigate("/tasks")}
              className="quick-action"
            >
              <Icon3D color="blue" size="sm">
                <CheckSquareIcon size={16} />
              </Icon3D>
              <div>
                <strong>Add Task</strong>
                <small>Schedule a new priority item</small>
              </div>
              <b>→</b>
            </button>

            <button
              type="button"
              onClick={() => navigate("/goals")}
              className="quick-action"
            >
              <Icon3D color="green" size="sm">
                <TargetIcon size={16} />
              </Icon3D>
              <div>
                <strong>Add Goal</strong>
                <small>Define a milestone target</small>
              </div>
              <b>→</b>
            </button>

            <button
              type="button"
              onClick={() => navigate("/ai-planner")}
              className="quick-action ai-action"
            >
              <Icon3D color="navy" size="sm">
                <SparkleIcon size={16} />
              </Icon3D>
              <div>
                <strong>Ask AI</strong>
                <small>Generate an intelligent daily plan</small>
              </div>
              <b>→</b>
            </button>

            <button
              type="button"
              onClick={() => navigate("/health")}
              className="quick-action"
            >
              <Icon3D color="cyan" size="sm">
                <HealthIcon size={16} />
              </Icon3D>
              <div>
                <strong>Health & Wellness</strong>
                <small>Log water, sleep, or exercise</small>
              </div>
              <b>→</b>
            </button>
          </div>
        </div>
      </section>

      {/* Main Content Row 2: Goal Progress & Upcoming / Recent Activities */}
      <section className="dashboard-content secondary">
        {/* Goal Progress */}
        <div className="dashboard-panel">
          <div className="panel-header">
            <div>
              <h2>Goal Progress</h2>
              <p>Your active long-term milestones</p>
            </div>
            <button
              type="button"
              onClick={() => navigate("/goals")}
              className="view-all-button"
            >
              View goals →
            </button>
          </div>

          <div className="goals-progress-list">
            {activeGoals.length > 0 ? (
              activeGoals.map((g) => (
                <div key={g.id} className="dash-goal-row">
                  <div className="dash-goal-top">
                    <h4>{g.title}</h4>
                    <strong>{g.progress}%</strong>
                  </div>
                  <div className="dash-goal-bar-track">
                    <div
                      className="dash-goal-bar-fill"
                      style={{ width: `${g.progress}%` }}
                    />
                  </div>
                </div>
              ))
            ) : (
              <EmptyState3D
                imageSrc={goals3dImg}
                title="No active goals yet"
                description="Set your first milestone to track progress automatically."
                actionLabel="Set a Goal"
                onAction={() => navigate("/goals")}
              />
            )}
          </div>
        </div>

        {/* Upcoming Tasks & Recent Activities */}
        <div className="dashboard-panel">
          <div className="panel-header">
            <div>
              <h2>Upcoming & Recent</h2>
              <p>Next scheduled items & check-ins</p>
            </div>
            <button
              type="button"
              onClick={() => navigate("/calendar")}
              className="view-all-button"
            >
              Calendar →
            </button>
          </div>

          <div className="activity-feed-list">
            {upcomingTasks.slice(0, 3).map((ut) => (
              <div key={`up-${ut.id}`} className="dash-activity-row">
                <Icon3D color="purple" size="sm">
                  <ClockIcon size={15} />
                </Icon3D>
                <div className="dash-activity-info">
                  <h4>{ut.title}</h4>
                  <span>Upcoming • {ut.task_date}</span>
                </div>
              </div>
            ))}

            {recentActivities.map((act, i) => (
              <div key={`act-${i}`} className="dash-activity-row">
                <Icon3D color="green" size="sm">
                  <ActivityIcon size={15} />
                </Icon3D>
                <div className="dash-activity-info">
                  <h4>{act.title}</h4>
                  <span>{act.time || "Recent"}</span>
                </div>
              </div>
            ))}

            {upcomingTasks.length === 0 && recentActivities.length === 0 && (
              <div className="compact-empty-box">
                <p>No upcoming schedules or activities logged yet.</p>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Productivity Overview */}
      <section className="dashboard-productivity">
        <div className="productivity-info">
          <div>
            <p className="dashboard-eyebrow">PRODUCTIVITY OVERVIEW</p>
            <h2>Your daily completion rate</h2>
            <p>Check off scheduled tasks to boost today's execution score.</p>
          </div>

          <div className="productivity-number">
            {dashboard?.productivity_percentage ?? 0}
            <span>%</span>
          </div>
        </div>

        <div className="progress-bar">
          <div
            className="progress-fill"
            style={{
              width: `${Math.min(dashboard?.productivity_percentage ?? 0, 100)}%`,
            }}
          />
        </div>

        <div className="productivity-footer">
          <span>Completed: <strong>{dashboard?.completed_tasks ?? 0}</strong></span>
          <span>Pending: <strong>{dashboard?.pending_tasks ?? 0}</strong></span>
        </div>
      </section>

      {/* AI Assistant Footer CTA */}
      <section className="dashboard-ai-card">
        <div className="ai-card-orb">
          <AIOrb3D compact />
        </div>

        <div className="ai-card-content">
          <p className="dashboard-eyebrow">AI LIFE ARCHITECT</p>
          <h2>Want an optimized schedule for tomorrow?</h2>
          <p>
            Let Gemini synthesize tasks, habits, and focus intervals tailored to your life profile.
          </p>
        </div>

        <button type="button" onClick={() => navigate("/ai-planner")}>
          Open AI Planner →
        </button>
      </section>
    </div>
  );
}

export default Dashboard;
