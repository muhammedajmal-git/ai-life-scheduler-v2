import { useEffect, useState } from "react";
import {
  getTodayWater,
  addWaterGlass,
  removeWaterGlass,
  getSleepLogs,
  createSleepLog,
  deleteSleepLog,
  getExerciseLogs,
  createExerciseLog,
  deleteExerciseLog,
  getMeditationLogs,
  createMeditationLog,
  deleteMeditationLog,
} from "../../../services/healthService";
import {
  showError,
  showSuccess,
  showDeleteConfirm,
  showToast,
  extractErrorMessage,
} from "../../../utils/alerts";
import { Tilt3DCard, Icon3D } from "../../../components/Visual3D/Visual3D";
import {
  DropletIcon,
  MoonIcon,
  ActivityIcon,
  HealthIcon,
} from "../../../components/Icons/AppIcons";
import health3dImg from "../../../assets/3d/health-3d.webp";
import "./HealthPage.css";

function calculateSleepDuration(bedTimeStr, wakeTimeStr) {
  if (!bedTimeStr || !wakeTimeStr) return 8;
  const [bh, bm] = bedTimeStr.split(":").map(Number);
  const [wh, wm] = wakeTimeStr.split(":").map(Number);
  let diffMins = wh * 60 + wm - (bh * 60 + bm);
  if (diffMins <= 0) diffMins += 24 * 60;
  return Number((diffMins / 60).toFixed(1));
}

function HealthPage() {
  const [activeTab, setActiveTab] = useState("overview");
  const [loading, setLoading] = useState(true);

  const [waterData, setWaterData] = useState({
    consumed: 0,
    goal: 8,
    percentage: 0,
  });

  const [sleepLogs, setSleepLogs] = useState([]);
  const [sleepForm, setSleepForm] = useState({
    sleep_date: new Date().toISOString().split("T")[0],
    bedtime_time: "23:00",
    wake_time_time: "07:00",
    duration: 8,
    quality: "good",
  });

  const [exerciseLogs, setExerciseLogs] = useState([]);
  const [exerciseForm, setExerciseForm] = useState({
    exercise_date: new Date().toISOString().split("T")[0],
    exercise_type: "running",
    duration: 30,
    calories_burned: 250,
    notes: "",
  });

  const [meditationLogs, setMeditationLogs] = useState([]);
  const [meditationForm, setMeditationForm] = useState({
    meditation_date: new Date().toISOString().split("T")[0],
    duration: 15,
    notes: "",
  });

  useEffect(() => {
    let active = true;
    Promise.all([
      getTodayWater().catch(() => ({ consumed: 0, goal: 8, percentage: 0 })),
      getSleepLogs().catch(() => []),
      getExerciseLogs().catch(() => []),
      getMeditationLogs().catch(() => []),
    ])
      .then(([waterRes, sleepRes, exRes, medRes]) => {
        if (!active) return;
        setWaterData({
          consumed: waterRes?.consumed ?? waterRes?.amount ?? 0,
          goal: waterRes?.goal || 8,
          percentage: waterRes?.percentage || 0,
        });
        setSleepLogs(Array.isArray(sleepRes) ? sleepRes : []);
        setExerciseLogs(Array.isArray(exRes) ? exRes : []);
        setMeditationLogs(Array.isArray(medRes) ? medRes : []);
      })
      .catch((err) => {
        console.error("Health load error:", err);
        if (active) showError("Failed to load health metrics.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const handleAddWater = async () => {
    try {
      const res = await addWaterGlass(1);
      setWaterData({
        consumed: res?.consumed ?? waterData.consumed + 1,
        goal: res?.goal || waterData.goal,
        percentage:
          res?.percentage ??
          Math.min(100, Math.round(((waterData.consumed + 1) / (waterData.goal || 8)) * 100)),
      });
      showToast("+1 glass of water logged");
    } catch {
      showError("Failed to update water intake.");
    }
  };

  const handleRemoveWater = async () => {
    if (waterData.consumed <= 0) return;
    try {
      const res = await removeWaterGlass();
      setWaterData({
        consumed: res?.consumed ?? Math.max(0, waterData.consumed - 1),
        goal: res?.goal || waterData.goal,
        percentage: res?.percentage || 0,
      });
      showToast("Water log decreased", "info");
    } catch {
      showError("Failed to remove water.");
    }
  };

  const handleSleepTimeChange = (field, value) => {
    const updated = { ...sleepForm, [field]: value };
    updated.duration = calculateSleepDuration(
      updated.bedtime_time,
      updated.wake_time_time
    );
    setSleepForm(updated);
  };

  const handleSaveSleep = async (e) => {
    e.preventDefault();
    try {
      // Build valid ISO timestamps where wake_time > bedtime
      const wakeDateObj = new Date(`${sleepForm.sleep_date}T${sleepForm.wake_time_time}:00`);
      const bedDateObj = new Date(`${sleepForm.sleep_date}T${sleepForm.bedtime_time}:00`);
      if (bedDateObj >= wakeDateObj) {
        bedDateObj.setDate(bedDateObj.getDate() - 1);
      }

      const payload = {
        sleep_date: sleepForm.sleep_date,
        bedtime: bedDateObj.toISOString(),
        wake_time: wakeDateObj.toISOString(),
        duration: sleepForm.duration,
        quality: sleepForm.quality,
      };

      await createSleepLog(payload);
      await showSuccess("Sleep log saved successfully.");
      const updated = await getSleepLogs();
      setSleepLogs(Array.isArray(updated) ? updated : []);
    } catch (err) {
      showError(extractErrorMessage(err, "Failed to record sleep."));
    }
  };

  const handleDeleteSleep = async (id) => {
    const res = await showDeleteConfirm("this sleep record");
    if (!res.isConfirmed) return;
    try {
      await deleteSleepLog(id);
      setSleepLogs((prev) => prev.filter((item) => item.id !== id));
      showToast("Sleep log deleted");
    } catch {
      showError("Failed to delete sleep record.");
    }
  };

  const handleSaveExercise = async (e) => {
    e.preventDefault();
    try {
      await createExerciseLog(exerciseForm);
      await showSuccess("Workout logged successfully.");
      const updated = await getExerciseLogs();
      setExerciseLogs(Array.isArray(updated) ? updated : []);
      setExerciseForm({
        ...exerciseForm,
        notes: "",
      });
    } catch (err) {
      showError(extractErrorMessage(err, "Failed to record workout."));
    }
  };

  const handleDeleteExercise = async (id) => {
    const res = await showDeleteConfirm("this workout record");
    if (!res.isConfirmed) return;
    try {
      await deleteExerciseLog(id);
      setExerciseLogs((prev) => prev.filter((item) => item.id !== id));
      showToast("Workout deleted");
    } catch {
      showError("Failed to delete exercise log.");
    }
  };

  const handleSaveMeditation = async (e) => {
    e.preventDefault();
    try {
      await createMeditationLog(meditationForm);
      await showSuccess("Mindfulness session recorded.");
      const updated = await getMeditationLogs();
      setMeditationLogs(Array.isArray(updated) ? updated : []);
      setMeditationForm({
        ...meditationForm,
        notes: "",
      });
    } catch (err) {
      showError(extractErrorMessage(err, "Failed to record meditation."));
    }
  };

  const handleDeleteMeditation = async (id) => {
    const res = await showDeleteConfirm("this meditation session");
    if (!res.isConfirmed) return;
    try {
      await deleteMeditationLog(id);
      setMeditationLogs((prev) => prev.filter((item) => item.id !== id));
      showToast("Session deleted");
    } catch {
      showError("Failed to delete meditation entry.");
    }
  };

  const lastNightSleep = sleepLogs.length > 0 ? sleepLogs[0] : null;
  const totalWorkoutMins = exerciseLogs.reduce(
    (acc, curr) => acc + (Number(curr.duration) || 0),
    0
  );
  const totalMeditationMins = meditationLogs.reduce(
    (acc, curr) => acc + (Number(curr.duration) || 0),
    0
  );

  // SVG Ring math
  const ringRadius = 56;
  const ringCircumference = 2 * Math.PI * ringRadius;
  const ringOffset =
    ringCircumference -
    (Math.min(100, waterData.percentage) / 100) * ringCircumference;

  return (
    <div className="health-page page-enter">
      {/* Header */}
      <div className="health-header-bar">
        <div>
          <div className="health-eyebrow">VITALITY & RECOVERY</div>
          <h1>Health & Wellness</h1>
          <p className="health-subtitle">
            Balance cognitive focus with hydration, sleep cycles, movement, and calm reflection.
          </p>
        </div>

        <div className="health-nav-tabs">
          {[
            { id: "overview", label: "Overview", icon: <HealthIcon size={15} /> },
            { id: "water", label: "Water", icon: <DropletIcon size={15} /> },
            { id: "sleep", label: "Sleep", icon: <MoonIcon size={15} /> },
            { id: "exercise", label: "Exercise", icon: <ActivityIcon size={15} /> },
            { id: "meditation", label: "Meditation", icon: <HealthIcon size={15} /> },
          ].map((tab) => (
            <button
              type="button"
              key={tab.id}
              className={`health-nav-btn ${activeTab === tab.id ? "active" : ""}`}
              onClick={() => setActiveTab(tab.id)}
            >
              {tab.icon}
              <span>{tab.label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Summary Row */}
      <div className="health-summary-cards">
        <Tilt3DCard className="health-card" onClick={() => setActiveTab("water")}>
          <Icon3D color="cyan" size="md">
            <DropletIcon size={21} />
          </Icon3D>
          <div className="health-card-body">
            <span>Water Today</span>
            <strong>
              {waterData.consumed} / {waterData.goal} <small>glasses</small>
            </strong>
            <div className="health-prog-bar">
              <div
                className="health-prog-fill water"
                style={{ width: `${Math.min(100, waterData.percentage)}%` }}
              />
            </div>
          </div>
        </Tilt3DCard>

        <Tilt3DCard className="health-card" onClick={() => setActiveTab("sleep")}>
          <Icon3D color="purple" size="md">
            <MoonIcon size={21} />
          </Icon3D>
          <div className="health-card-body">
            <span>Last Sleep</span>
            <strong>
              {lastNightSleep ? `${lastNightSleep.duration} hrs` : "No log"}
            </strong>
            <span className="sleep-quality-tag">
              Quality: {lastNightSleep ? lastNightSleep.quality : "—"}
            </span>
          </div>
        </Tilt3DCard>

        <Tilt3DCard className="health-card" onClick={() => setActiveTab("exercise")}>
          <Icon3D color="amber" size="md">
            <ActivityIcon size={21} />
          </Icon3D>
          <div className="health-card-body">
            <span>Total Exercise</span>
            <strong>{totalWorkoutMins} mins</strong>
            <span className="health-subtag">
              {exerciseLogs.length} workouts logged
            </span>
          </div>
        </Tilt3DCard>

        <Tilt3DCard className="health-card" onClick={() => setActiveTab("meditation")}>
          <Icon3D color="green" size="md">
            <HealthIcon size={21} />
          </Icon3D>
          <div className="health-card-body">
            <span>Mindfulness</span>
            <strong>{totalMeditationMins} mins</strong>
            <span className="health-subtag">
              {meditationLogs.length} calm sessions
            </span>
          </div>
        </Tilt3DCard>
      </div>

      {loading ? (
        <div className="health-overview-layout">
          <div className="skeleton-box" style={{ height: "320px" }} />
          <div className="skeleton-box" style={{ height: "320px" }} />
        </div>
      ) : (
        <>
          {/* OVERVIEW TAB */}
          {activeTab === "overview" && (
            <div className="health-overview-layout">
              {/* Hydration Widget */}
              <div className="widget-card hydration-quick-widget">
                <div className="hydration-visual-top">
                  <img
                    src={health3dImg}
                    alt="3D Hydration Wellness"
                    className="health-3d-thumb"
                    loading="lazy"
                    decoding="async"
                  />
                  <div>
                    <h3>Daily Hydration</h3>
                    <p>Target: {waterData.goal} glasses</p>
                  </div>
                </div>

                <div className="hydration-ring-wrapper">
                  <svg width="136" height="136" viewBox="0 0 136 136">
                    <circle
                      cx="68"
                      cy="68"
                      r={ringRadius}
                      fill="none"
                      stroke="#E0F2FE"
                      strokeWidth="10"
                    />
                    <circle
                      cx="68"
                      cy="68"
                      r={ringRadius}
                      fill="none"
                      stroke="#0EA5E9"
                      strokeWidth="10"
                      strokeLinecap="round"
                      strokeDasharray={ringCircumference}
                      strokeDashoffset={ringOffset}
                      transform="rotate(-90 68 68)"
                      style={{ transition: "stroke-dashoffset 0.45s ease" }}
                    />
                  </svg>
                  <div className="hydration-ring-center">
                    <strong>{waterData.consumed}</strong>
                    <span>{waterData.percentage}%</span>
                  </div>
                </div>

                <div className="water-quick-buttons">
                  <button
                    type="button"
                    className="btn-water minus"
                    onClick={handleRemoveWater}
                    disabled={waterData.consumed <= 0}
                  >
                    − 1 Glass
                  </button>
                  <button
                    type="button"
                    className="btn-water plus"
                    onClick={handleAddWater}
                  >
                    + 1 Glass
                  </button>
                </div>
              </div>

              {/* Activity Feed */}
              <div className="widget-card recent-wellness-widget">
                <h3>Recent Health Logs</h3>
                <p>Latest logged workouts, sleep nights, and mindfulness sessions.</p>
                <div className="wellness-activity-stream">
                  {exerciseLogs.slice(0, 3).map((ex) => (
                    <div key={`ex-${ex.id}`} className="activity-stream-item">
                      <span className="stream-badge run">Workout</span>
                      <div className="stream-info">
                        <strong>
                          {ex.exercise_type.toUpperCase()} • {ex.duration} mins
                        </strong>
                        <small>
                          {ex.exercise_date} • {ex.calories_burned || 0} kcal
                        </small>
                      </div>
                    </div>
                  ))}

                  {sleepLogs.slice(0, 2).map((sl) => (
                    <div key={`sl-${sl.id}`} className="activity-stream-item">
                      <span className="stream-badge sleep">Sleep</span>
                      <div className="stream-info">
                        <strong>{sl.duration} hrs Rest</strong>
                        <small>
                          {sl.sleep_date} • Quality: {sl.quality}
                        </small>
                      </div>
                    </div>
                  ))}

                  {meditationLogs.slice(0, 2).map((m) => (
                    <div key={`med-${m.id}`} className="activity-stream-item">
                      <span className="stream-badge med">Mindfulness</span>
                      <div className="stream-info">
                        <strong>{m.duration} mins Meditation</strong>
                        <small>{m.meditation_date}</small>
                      </div>
                    </div>
                  ))}

                  {exerciseLogs.length === 0 &&
                    sleepLogs.length === 0 &&
                    meditationLogs.length === 0 && (
                      <div className="stream-empty">
                        No wellness logs recorded yet. Switch tabs above to log your first entry.
                      </div>
                    )}
                </div>
              </div>
            </div>
          )}

          {/* WATER TAB */}
          {activeTab === "water" && (
            <div className="tracker-card water-tracker-full">
              <img
                src={health3dImg}
                alt="3D Hydration Sphere"
                className="water-hero-3d"
                loading="lazy"
                decoding="async"
              />
              <h2>Daily Water Tracker</h2>
              <p>Stay sharp and energized by completing your {waterData.goal}-glass goal.</p>

              <div className="water-full-counter">
                <button
                  type="button"
                  className="water-step-btn minus"
                  onClick={handleRemoveWater}
                  disabled={waterData.consumed <= 0}
                >
                  −
                </button>
                <div className="water-glasses-hero">
                  <strong>{waterData.consumed}</strong>
                  <span>of {waterData.goal} glasses</span>
                </div>
                <button
                  type="button"
                  className="water-step-btn plus"
                  onClick={handleAddWater}
                >
                  +
                </button>
              </div>

              <div className="water-progress-detailed">
                <div className="progress-labels">
                  <span>Hydration Completion</span>
                  <strong>{waterData.percentage}%</strong>
                </div>
                <div className="big-prog-bar">
                  <div
                    className="big-prog-fill"
                    style={{ width: `${Math.min(100, waterData.percentage)}%` }}
                  />
                </div>
              </div>
            </div>
          )}

          {/* SLEEP TAB */}
          {activeTab === "sleep" && (
            <div className="health-tab-content grid-2">
              <div className="tracker-card">
                <h3>Log Sleep Session</h3>
                <form onSubmit={handleSaveSleep} className="health-form">
                  <div className="form-group">
                    <label>Wake Date</label>
                    <input
                      type="date"
                      required
                      value={sleepForm.sleep_date}
                      onChange={(e) =>
                        setSleepForm({ ...sleepForm, sleep_date: e.target.value })
                      }
                    />
                  </div>

                  <div className="form-row-2">
                    <div className="form-group">
                      <label>Bedtime</label>
                      <input
                        type="time"
                        required
                        value={sleepForm.bedtime_time}
                        onChange={(e) =>
                          handleSleepTimeChange("bedtime_time", e.target.value)
                        }
                      />
                    </div>

                    <div className="form-group">
                      <label>Wake-up Time</label>
                      <input
                        type="time"
                        required
                        value={sleepForm.wake_time_time}
                        onChange={(e) =>
                          handleSleepTimeChange("wake_time_time", e.target.value)
                        }
                      />
                    </div>
                  </div>

                  <div className="form-row-2">
                    <div className="form-group">
                      <label>Duration (Hours)</label>
                      <input
                        type="number"
                        step="0.5"
                        min="0.5"
                        max="24"
                        required
                        value={sleepForm.duration}
                        onChange={(e) =>
                          setSleepForm({ ...sleepForm, duration: e.target.value })
                        }
                      />
                    </div>

                    <div className="form-group">
                      <label>Sleep Quality</label>
                      <select
                        value={sleepForm.quality}
                        onChange={(e) =>
                          setSleepForm({ ...sleepForm, quality: e.target.value })
                        }
                      >
                        <option value="poor">Poor</option>
                        <option value="fair">Fair</option>
                        <option value="good">Good</option>
                        <option value="excellent">Excellent</option>
                      </select>
                    </div>
                  </div>

                  <button type="submit" className="primary-action-btn">
                    Save Sleep Log
                  </button>
                </form>
              </div>

              <div className="tracker-card">
                <h3>Sleep History</h3>
                <div className="logs-list">
                  {sleepLogs.length === 0 ? (
                    <p className="no-logs">No sleep records logged yet.</p>
                  ) : (
                    sleepLogs.map((log) => (
                      <div key={log.id} className="log-row-item">
                        <div>
                          <strong>
                            {log.sleep_date} • {log.duration} hrs
                          </strong>
                          <div className="log-sub">
                            {log.bedtime
                              ? `${new Date(log.bedtime).toLocaleTimeString([], {
                                  hour: "2-digit",
                                  minute: "2-digit",
                                })} → ${new Date(log.wake_time).toLocaleTimeString([], {
                                  hour: "2-digit",
                                  minute: "2-digit",
                                })} • `
                              : ""}
                            Quality: <span className="highlight">{log.quality}</span>
                          </div>
                        </div>
                        <button
                          type="button"
                          className="delete-log-btn"
                          onClick={() => handleDeleteSleep(log.id)}
                        >
                          Delete
                        </button>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          )}

          {/* EXERCISE TAB */}
          {activeTab === "exercise" && (
            <div className="health-tab-content grid-2">
              <div className="tracker-card">
                <h3>Log Exercise</h3>
                <form onSubmit={handleSaveExercise} className="health-form">
                  <div className="form-group">
                    <label>Date</label>
                    <input
                      type="date"
                      required
                      value={exerciseForm.exercise_date}
                      onChange={(e) =>
                        setExerciseForm({
                          ...exerciseForm,
                          exercise_date: e.target.value,
                        })
                      }
                    />
                  </div>

                  <div className="form-row-2">
                    <div className="form-group">
                      <label>Activity Type</label>
                      <select
                        value={exerciseForm.exercise_type}
                        onChange={(e) =>
                          setExerciseForm({
                            ...exerciseForm,
                            exercise_type: e.target.value,
                          })
                        }
                      >
                        <option value="running">Running</option>
                        <option value="walking">Walking</option>
                        <option value="cycling">Cycling</option>
                        <option value="gym">Gym / Strength</option>
                        <option value="swimming">Swimming</option>
                        <option value="yoga">Yoga</option>
                        <option value="other">Other</option>
                      </select>
                    </div>

                    <div className="form-group">
                      <label>Duration (Mins)</label>
                      <input
                        type="number"
                        min="1"
                        required
                        value={exerciseForm.duration}
                        onChange={(e) =>
                          setExerciseForm({
                            ...exerciseForm,
                            duration: e.target.value,
                          })
                        }
                      />
                    </div>
                  </div>

                  <div className="form-group">
                    <label>Calories Burned (kcal)</label>
                    <input
                      type="number"
                      min="0"
                      value={exerciseForm.calories_burned}
                      onChange={(e) =>
                        setExerciseForm({
                          ...exerciseForm,
                          calories_burned: e.target.value,
                        })
                      }
                    />
                  </div>

                  <div className="form-group">
                    <label>Workout Notes</label>
                    <input
                      type="text"
                      placeholder="e.g. 5km outdoor tempo run"
                      value={exerciseForm.notes}
                      onChange={(e) =>
                        setExerciseForm({ ...exerciseForm, notes: e.target.value })
                      }
                    />
                  </div>

                  <button type="submit" className="primary-action-btn">
                    Record Workout
                  </button>
                </form>
              </div>

              <div className="tracker-card">
                <h3>Exercise History</h3>
                <div className="logs-list">
                  {exerciseLogs.length === 0 ? (
                    <p className="no-logs">No workouts logged yet.</p>
                  ) : (
                    exerciseLogs.map((log) => (
                      <div key={log.id} className="log-row-item">
                        <div>
                          <strong>
                            {log.exercise_type.toUpperCase()} • {log.duration} mins
                          </strong>
                          <div className="log-sub">
                            {log.exercise_date} • {log.calories_burned || 0} kcal
                            {log.notes && ` — ${log.notes}`}
                          </div>
                        </div>
                        <button
                          type="button"
                          className="delete-log-btn"
                          onClick={() => handleDeleteExercise(log.id)}
                        >
                          Delete
                        </button>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          )}

          {/* MEDITATION TAB */}
          {activeTab === "meditation" && (
            <div className="health-tab-content grid-2">
              <div className="tracker-card">
                <h3>Log Mindfulness Session</h3>
                <form onSubmit={handleSaveMeditation} className="health-form">
                  <div className="form-group">
                    <label>Date</label>
                    <input
                      type="date"
                      required
                      value={meditationForm.meditation_date}
                      onChange={(e) =>
                        setMeditationForm({
                          ...meditationForm,
                          meditation_date: e.target.value,
                        })
                      }
                    />
                  </div>

                  <div className="form-group">
                    <label>Duration (Minutes)</label>
                    <input
                      type="number"
                      min="1"
                      required
                      value={meditationForm.duration}
                      onChange={(e) =>
                        setMeditationForm({
                          ...meditationForm,
                          duration: e.target.value,
                        })
                      }
                    />
                  </div>

                  <div className="form-group">
                    <label>Reflection Notes</label>
                    <textarea
                      rows="3"
                      placeholder="Box breathing, calm reset, or evening mindfulness..."
                      value={meditationForm.notes}
                      onChange={(e) =>
                        setMeditationForm({
                          ...meditationForm,
                          notes: e.target.value,
                        })
                      }
                    />
                  </div>

                  <button type="submit" className="primary-action-btn">
                    Record Session
                  </button>
                </form>
              </div>

              <div className="tracker-card">
                <h3>Meditation History</h3>
                <div className="logs-list">
                  {meditationLogs.length === 0 ? (
                    <p className="no-logs">No meditation sessions logged yet.</p>
                  ) : (
                    meditationLogs.map((log) => (
                      <div key={log.id} className="log-row-item">
                        <div>
                          <strong>{log.duration} Minutes Mindfulness</strong>
                          <div className="log-sub">
                            {log.meditation_date}
                            {log.notes && ` — ${log.notes}`}
                          </div>
                        </div>
                        <button
                          type="button"
                          className="delete-log-btn"
                          onClick={() => handleDeleteMeditation(log.id)}
                        >
                          Delete
                        </button>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}

export default HealthPage;
