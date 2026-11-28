import { useEffect, useState } from "react";
import {
  getProductivityAnalytics,
  getFocusAnalytics,
  getSleepAnalytics,
} from "../../../services/analyticsService";
import { getTodayWater } from "../../../services/healthService";
import { showError, showToast } from "../../../utils/alerts";
import { Tilt3DCard, Icon3D } from "../../../components/Visual3D/Visual3D";
import {
  CheckSquareIcon,
  FlameIcon,
  TargetIcon,
  ClockIcon,
  DropletIcon,
  MoonIcon,
} from "../../../components/Icons/AppIcons";
import "./AnalyticsPage.css";

function AnalyticsPage() {
  const [productivity, setProductivity] = useState(null);
  const [focus, setFocus] = useState(null);
  const [sleep, setSleep] = useState(null);
  const [water, setWater] = useState(null);
  const [loading, setLoading] = useState(true);
  const [summaryWindow, setSummaryWindow] = useState("weekly"); // 'weekly' | 'overall'

  const loadAllAnalytics = async (showNotice = false) => {
    try {
      const [prodRes, focusRes, sleepRes, waterRes] = await Promise.all([
        getProductivityAnalytics().catch(() => null),
        getFocusAnalytics().catch(() => null),
        getSleepAnalytics().catch(() => null),
        getTodayWater().catch(() => null),
      ]);
      setProductivity(prodRes);
      setFocus(focusRes);
      setSleep(sleepRes);
      setWater(waterRes);
      if (showNotice) {
        showToast("Analytics metrics refreshed");
      }
    } catch (err) {
      console.error("Analytics load error:", err);
      showError("Failed to load analytics metrics.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let active = true;
    Promise.all([
      getProductivityAnalytics().catch(() => null),
      getFocusAnalytics().catch(() => null),
      getSleepAnalytics().catch(() => null),
      getTodayWater().catch(() => null),
    ])
      .then(([prodRes, focusRes, sleepRes, waterRes]) => {
        if (active) {
          setProductivity(prodRes);
          setFocus(focusRes);
          setSleep(sleepRes);
          setWater(waterRes);
        }
      })
      .catch((err) => {
        console.error("Analytics load error:", err);
        if (active) showError("Failed to load analytics metrics.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  if (loading) {
    return (
      <div className="analytics-page page-enter">
        <div className="analytics-kpi-grid">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="skeleton-box" style={{ height: "146px" }} />
          ))}
        </div>
        <div className="analytics-charts-grid">
          <div className="skeleton-box" style={{ height: "340px" }} />
          <div className="skeleton-box" style={{ height: "340px" }} />
        </div>
      </div>
    );
  }

  const taskStats = productivity?.tasks || {
    total: 0,
    completed: 0,
    pending: 0,
    completion_percentage: 0,
  };
  const goalStats = productivity?.goals || {
    total: 0,
    completed: 0,
    average_progress: 0,
  };
  const habitStats = productivity?.habits || {
    total: 0,
    active: 0,
    best_streak: 0,
    consistency_percentage: 0,
  };
  const dailyTrends = productivity?.daily_trends || [];

  const focusTotalMins =
    focus?.total_focus_minutes || productivity?.focus_minutes || 0;
  const focusHours = (focusTotalMins / 60).toFixed(1);

  const sleepSummary = sleep?.summary || {};
  const sleepDays = sleep?.last_7_days || [];

  const waterConsumed = water?.consumed ?? 0;
  const waterGoal = water?.goal ?? 8;
  const waterPct = water?.percentage ?? 0;

  // Weekly aggregate computed strictly from real daily_trends array
  const weeklyCompleted = dailyTrends.reduce(
    (sum, d) => sum + (Number(d.completed_tasks) || 0),
    0
  );
  const weeklyTotal = dailyTrends.reduce(
    (sum, d) => sum + (Number(d.total_tasks) || 0),
    0
  );
  const weeklyPct =
    weeklyTotal > 0 ? Math.round((weeklyCompleted / weeklyTotal) * 100) : 0;

  const displayedTaskRate =
    summaryWindow === "weekly" ? weeklyPct : taskStats.completion_percentage;
  const displayedTaskSub =
    summaryWindow === "weekly"
      ? `${weeklyCompleted} of ${weeklyTotal} tasks in past 7 days`
      : `${taskStats.completed} of ${taskStats.total} all-time tasks`;

  return (
    <div className="analytics-page page-enter">
      {/* Header */}
      <div className="analytics-header">
        <div>
          <div className="analytics-eyebrow">TELEMETRY & PERFORMANCE</div>
          <h1>System Analytics</h1>
          <p className="analytics-subtitle">
            Real-time metrics calculated directly from your tasks, goals, habits, focus sessions, sleep, and hydration logs.
          </p>
        </div>

        <div className="analytics-controls">
          <div className="window-toggle">
            <button
              type="button"
              className={summaryWindow === "weekly" ? "active" : ""}
              onClick={() => setSummaryWindow("weekly")}
            >
              7-Day Summary
            </button>
            <button
              type="button"
              className={summaryWindow === "overall" ? "active" : ""}
              onClick={() => setSummaryWindow("overall")}
            >
              All-Time Totals
            </button>
          </div>

          <button
            type="button"
            className="primary-action-btn"
            onClick={() => loadAllAnalytics(true)}
          >
            Refresh
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="analytics-kpi-grid">
        <Tilt3DCard className="kpi-card">
          <div className="kpi-card-top">
            <Icon3D color="green" size="sm">
              <CheckSquareIcon size={17} />
            </Icon3D>
            <span className="kpi-pill">Tasks</span>
          </div>
          <div className="kpi-card-value">{displayedTaskRate}%</div>
          <div className="kpi-prog-track">
            <div
              className="kpi-prog-bar green"
              style={{ width: `${displayedTaskRate}%` }}
            />
          </div>
          <span className="kpi-card-sub">{displayedTaskSub}</span>
        </Tilt3DCard>

        <Tilt3DCard className="kpi-card">
          <div className="kpi-card-top">
            <Icon3D color="amber" size="sm">
              <FlameIcon size={17} />
            </Icon3D>
            <span className="kpi-pill">Best: {habitStats.best_streak}d</span>
          </div>
          <div className="kpi-card-value">{habitStats.consistency_percentage}%</div>
          <div className="kpi-prog-track">
            <div
              className="kpi-prog-bar amber"
              style={{ width: `${habitStats.consistency_percentage}%` }}
            />
          </div>
          <span className="kpi-card-sub">
            Habit consistency ({habitStats.active} active)
          </span>
        </Tilt3DCard>

        <Tilt3DCard className="kpi-card">
          <div className="kpi-card-top">
            <Icon3D color="blue" size="sm">
              <TargetIcon size={17} />
            </Icon3D>
            <span className="kpi-pill">{goalStats.completed} Done</span>
          </div>
          <div className="kpi-card-value">{goalStats.average_progress}%</div>
          <div className="kpi-prog-track">
            <div
              className="kpi-prog-bar blue"
              style={{ width: `${goalStats.average_progress}%` }}
            />
          </div>
          <span className="kpi-card-sub">
            Avg progress across {goalStats.total} goals
          </span>
        </Tilt3DCard>

        <Tilt3DCard className="kpi-card">
          <div className="kpi-card-top">
            <Icon3D color="purple" size="sm">
              <ClockIcon size={17} />
            </Icon3D>
            <span className="kpi-pill">
              {focus?.completed_sessions || 0} sessions
            </span>
          </div>
          <div className="kpi-card-value">
            {focusHours} <small>hrs</small>
          </div>
          <div className="kpi-prog-track">
            <div
              className="kpi-prog-bar purple"
              style={{
                width: `${Math.min(100, (focusTotalMins / 300) * 100)}%`,
              }}
            />
          </div>
          <span className="kpi-card-sub">
            Avg {Math.round(focus?.average_session || 0)} mins / session
          </span>
        </Tilt3DCard>
      </div>

      {/* Charts Grid */}
      <div className="analytics-charts-grid">
        {/* 7-Day Velocity Chart */}
        <div className="chart-panel-card">
          <div className="panel-header">
            <div>
              <h3>7-Day Task Execution Velocity</h3>
              <p>Completed tasks compared to total scheduled daily tasks</p>
            </div>
          </div>

          <div className="bar-chart-container">
            {dailyTrends.length === 0 ? (
              <div className="chart-empty-state">
                No task execution logs found over the past 7 days.
              </div>
            ) : (
              <div className="bar-chart-bars">
                {dailyTrends.map((day, idx) => {
                  const maxVal = Math.max(
                    ...dailyTrends.map((d) => d.total_tasks || 1),
                    4
                  );
                  const totalH = Math.max(
                    6,
                    Math.round(((day.total_tasks || 0) / maxVal) * 160)
                  );
                  const compH = Math.round(
                    ((day.completed_tasks || 0) / maxVal) * 160
                  );

                  return (
                    <div key={idx} className="chart-bar-column">
                      <span className="chart-val-top">
                        {day.completed_tasks}/{day.total_tasks}
                      </span>
                      <div className="chart-bar-track">
                        <div
                          className="bar-total"
                          style={{ height: `${totalH}px` }}
                          title={`Scheduled: ${day.total_tasks}`}
                        >
                          <div
                            className="bar-completed"
                            style={{ height: `${compH}px` }}
                            title={`Completed: ${day.completed_tasks}`}
                          />
                        </div>
                      </div>
                      <span className="chart-col-label">
                        {day.day_name || day.date?.slice(5)}
                      </span>
                      <span className="chart-col-rate">
                        {day.completion_rate}%
                      </span>
                    </div>
                  );
                })}
              </div>
            )}

            <div className="chart-legend">
              <span className="legend-item">
                <span className="legend-color completed" /> Completed
              </span>
              <span className="legend-item">
                <span className="legend-color scheduled" /> Total Scheduled
              </span>
            </div>
          </div>
        </div>

        {/* Sleep + Hydration Vitality Telemetry */}
        <div className="chart-panel-card">
          <div className="panel-header">
            <div>
              <h3>Sleep & Hydration Summary</h3>
              <p>Recovery averages against your personal daily targets</p>
            </div>
          </div>

          <div className="vitality-analytics-body">
            {/* Today Hydration Bar */}
            <div className="hydration-metric-row">
              <div className="hyd-left">
                <Icon3D color="cyan" size="sm">
                  <DropletIcon size={16} />
                </Icon3D>
                <div>
                  <strong>Water Intake Today</strong>
                  <span>
                    {waterConsumed} of {waterGoal} glasses target
                  </span>
                </div>
              </div>
              <strong className="hyd-pct">{waterPct}%</strong>
            </div>
            <div className="hyd-track">
              <div
                className="hyd-fill"
                style={{ width: `${Math.min(100, waterPct)}%` }}
              />
            </div>

            {/* Sleep Metrics Strip */}
            <div className="sleep-stat-strip">
              <div className="stat-pill">
                <MoonIcon size={14} />
                <span>Avg Sleep</span>
                <strong>{sleepSummary.average_sleep_hours || 0}h</strong>
              </div>
              <div className="stat-pill">
                <span>Target Met</span>
                <strong>{sleepSummary.target_percentage || 0}%</strong>
              </div>
              <div className="stat-pill">
                <span>Avg Quality</span>
                <strong className="capitalize">
                  {sleepSummary.average_quality || "No data"}
                </strong>
              </div>
            </div>

            <div className="sleep-bars-list">
              {sleepDays.length === 0 ? (
                <div className="chart-empty-state">
                  No sleep logs yet. Log rest in the Health module.
                </div>
              ) : (
                sleepDays.map((s, idx) => {
                  const pct = Math.min(100, Math.round((s.duration / 10) * 100));
                  return (
                    <div key={idx} className="sleep-bar-row">
                      <span className="sleep-row-date">{s.date}</span>
                      <div className="sleep-row-track">
                        <div
                          className={`sleep-row-fill quality-${s.quality}`}
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                      <span className="sleep-row-hours">{s.duration} hrs</span>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default AnalyticsPage;
