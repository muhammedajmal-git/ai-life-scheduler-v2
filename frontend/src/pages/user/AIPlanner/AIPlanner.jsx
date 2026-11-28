import { useEffect, useState, useRef } from "react";
import { useNavigate } from "react-router-dom";
import {
  getAIProfileCompletion,
  sendAIMessage,
  generateAILifePlan,
  approveAILifePlan,
  getCurrentAILifePlan,
  getAIChatHistory,
  clearAIChatHistory,
} from "../../../services/aiService";
import {
  showError,
  showSuccess,
  showConfirm,
  showDeleteConfirm,
  showToast,
} from "../../../utils/alerts";
import { AIOrb3D, Icon3D, EmptyState3D } from "../../../components/Visual3D/Visual3D";
import {
  SparkleIcon,
  TargetIcon,
  CheckSquareIcon,
  FlameIcon,
  ClockIcon,
  HealthIcon,
} from "../../../components/Icons/AppIcons";
import aiCore3dImg from "../../../assets/3d/ai-core-3d.webp";
import ChatMessage from "./ChatMessage";
import "./AIPlanner.css";

const QUICK_PROMPTS = [
  "How can I structure my morning for maximum deep focus?",
  "Analyze my current goals and suggest practical milestones.",
  "What daily habits will improve my sleep and lower stress?",
  "Optimize my balance between work blocks and mindful recovery.",
];

function AIPlanner() {
  const navigate = useNavigate();
  const chatBottomRef = useRef(null);
  const msgCounterRef = useRef(1);

  const [activeTab, setActiveTab] = useState("planner");
  const [profileComplete, setProfileComplete] = useState(true);
  const [checkingProfile, setCheckingProfile] = useState(true);

  // Plan State
  const [generatingPlan, setGeneratingPlan] = useState(false);
  const [approvingPlan, setApprovingPlan] = useState(false);
  const [currentPlan, setCurrentPlan] = useState(null);
  const [planId, setPlanId] = useState(null);
  const [planStatus, setPlanStatus] = useState(null);

  // Inline Edit Modal State for Plan Review
  const [editingItem, setEditingItem] = useState(null); // { section: 'goals'|'tasks'|'habits'|'time_blocks', index, data }

  // Chat State
  const [message, setMessage] = useState("");
  const [messages, setMessages] = useState([]);
  const [sendingMessage, setSendingMessage] = useState(false);

  useEffect(() => {
    const initialize = async () => {
      try {
        setCheckingProfile(true);
        const compData = await getAIProfileCompletion().catch(() => ({
          completion_percentage: 100,
          is_complete: true,
        }));
        const completion =
          compData?.completion_percentage ?? compData?.completion ?? 100;
        setProfileComplete(Boolean(compData?.is_complete) || completion >= 50);

        const planRes = await getCurrentAILifePlan().catch(() => null);
        if (planRes && planRes.has_plan && planRes.plan) {
          setCurrentPlan(planRes.plan);
          setPlanId(planRes.plan_id);
          setPlanStatus(planRes.status);
        }

        const historyRes = await getAIChatHistory().catch(() => null);
        if (historyRes?.messages?.length > 0) {
          const formatted = historyRes.messages.map((m) => ({
            id: m.id,
            text: m.message ?? m.content ?? "",
            type: m.role === "ai" || m.role === "assistant" ? "ai" : "user",
          }));
          setMessages(formatted);
        }
      } catch (err) {
        console.error("AI Planner init error:", err);
      } finally {
        setCheckingProfile(false);
      }
    };

    initialize();
  }, []);

  useEffect(() => {
    if (activeTab === "chat" && chatBottomRef.current) {
      chatBottomRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages, activeTab]);

  // Generate Plan
  const handleGeneratePlan = async () => {
    try {
      setGeneratingPlan(true);
      const res = await generateAILifePlan();
      if (res && res.plan) {
        setCurrentPlan(res.plan);
        setPlanId(res.plan_id);
        setPlanStatus("pending");
        showToast("Personalized AI Life Plan generated!");
      }
    } catch (err) {
      console.error("Generate plan error:", err);
      showError(
        err.response?.data?.message ||
          "Failed to generate AI Life Plan. Please verify your Life Profile."
      );
    } finally {
      setGeneratingPlan(false);
    }
  };

  // Review Controls: Remove Item
  const handleRemovePlanItem = (section, index) => {
    if (!currentPlan) return;
    const updatedList = (currentPlan[section] || []).filter((_, i) => i !== index);
    setCurrentPlan({
      ...currentPlan,
      [section]: updatedList,
    });
    if (planStatus === "approved") setPlanStatus("pending");
    showToast("Item removed from draft plan");
  };

  // Review Controls: Edit Item
  const handleOpenEditItem = (section, index, item) => {
    setEditingItem({ section, index, data: { ...item } });
  };

  const handleSaveEditItem = (e) => {
    e.preventDefault();
    if (!editingItem || !currentPlan) return;
    const { section, index, data } = editingItem;
    const updatedList = (currentPlan[section] || []).map((it, i) =>
      i === index ? data : it
    );
    setCurrentPlan({
      ...currentPlan,
      [section]: updatedList,
    });
    if (planStatus === "approved") setPlanStatus("pending");
    setEditingItem(null);
    showToast("Plan item updated");
  };

  // Approve Plan
  const handleApprovePlan = async () => {
    if (!currentPlan) return;

    const conf = await showConfirm(
      "Approve and commit these goals, tasks, habits, and health targets into your workspace?",
      "Apply AI Life Plan?",
      "Approve & Apply"
    );
    if (!conf.isConfirmed) return;

    try {
      setApprovingPlan(true);
      const res = await approveAILifePlan({
        plan_id: planId,
        plan: currentPlan,
      });
      setPlanStatus("approved");
      await showSuccess(
        res.message || "Life Plan integrated into your workspace!",
        "Plan Activated"
      );
    } catch (err) {
      console.error("Approve plan error:", err);
      showError(err.response?.data?.message || "Failed to approve life plan.");
    } finally {
      setApprovingPlan(false);
    }
  };

  // Send Chat Message
  const handleSendMessage = async (e, customText = null) => {
    if (e) e.preventDefault();
    const query = (customText || message).trim();
    if (!query || sendingMessage) return;

    const nextUserId = `u-${msgCounterRef.current++}`;
    const userMsg = { id: nextUserId, text: query, type: "user" };
    setMessages((prev) => [...prev, userMsg]);
    setMessage("");

    try {
      setSendingMessage(true);
      const res = await sendAIMessage(query);
      const nextAiId = `a-${msgCounterRef.current++}`;
      const aiReply = {
        id: nextAiId,
        text: res.response || res.message || "I am analyzing your life system.",
        type: "ai",
      };
      setMessages((prev) => [...prev, aiReply]);
    } catch (err) {
      console.error("AI send error:", err);
      showError("Failed to get response from Gemini assistant.");
    } finally {
      setSendingMessage(false);
    }
  };

  // Clear Chat History
  const handleClearChat = async () => {
    const conf = await showDeleteConfirm(
      "your AI chat history",
      "All past questions and Gemini advice messages in this conversation will be cleared."
    );
    if (!conf.isConfirmed) return;

    try {
      await clearAIChatHistory();
      setMessages([]);
      showToast("Chat history cleared");
    } catch {
      showError("Failed to clear chat history.");
    }
  };

  if (checkingProfile) {
    return (
      <div className="ai-profile-check">
        <div className="spinner" />
        <p>Connecting to Gemini AI Architect...</p>
      </div>
    );
  }

  if (!profileComplete) {
    return (
      <div className="ai-planner-page page-enter">
        <EmptyState3D
          imageSrc={aiCore3dImg}
          title="Complete Your Life Profile First"
          description="Gemini needs your daily rhythm, focus capacity, and wellness preferences before crafting personalized plans."
          actionLabel="Calibrate Life Profile →"
          onAction={() => navigate("/profile")}
        />
      </div>
    );
  }

  const timeBlocks =
    currentPlan?.time_blocks || currentPlan?.schedule || [];

  return (
    <div className="ai-planner-page page-enter">
      {/* Header + Mode Switcher */}
      <div className="ai-header-bar">
        <div>
          <div className="ai-eyebrow">GEMINI INTELLIGENCE</div>
          <h1>AI Life Architect</h1>
          <p className="ai-subtitle">
            Synthesize custom schedules, review items, and consult your personal AI strategist.
          </p>
        </div>

        <div className="ai-main-tab-toggle">
          <button
            type="button"
            className={`ai-tab-btn ${activeTab === "planner" ? "active" : ""}`}
            onClick={() => setActiveTab("planner")}
          >
            <SparkleIcon size={16} />
            <span>Life Plan Generator</span>
          </button>
          <button
            type="button"
            className={`ai-tab-btn ${activeTab === "chat" ? "active" : ""}`}
            onClick={() => setActiveTab("chat")}
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
            </svg>
            <span>AI Coach Chat</span>
          </button>
        </div>
      </div>

      {/* TAB 1: LIFE PLAN GENERATOR & REVIEW */}
      {activeTab === "planner" && (
        <div className="planner-tab-container">
          {/* 3D AI Hero Canvas */}
          <div className="planner-hero-card">
            <div className="hero-content">
              <div className="ai-sparkle-badge">
                <SparkleIcon size={13} />
                <span>GEMINI LIFE SYNTHESIS</span>
              </div>
              <h2>Architect Your Optimal Routine</h2>
              <p>
                Analyzes your Life Profile, sleep window, work boundaries, and AI mode to propose synced goals, tasks, habits, and wellness targets.
              </p>

              <div className="hero-cta-row">
                <button
                  type="button"
                  className="hero-generate-btn"
                  onClick={handleGeneratePlan}
                  disabled={generatingPlan}
                >
                  {generatingPlan ? (
                    <>
                      <span className="spinner-small" />
                      <span>Synthesizing Plan...</span>
                    </>
                  ) : (
                    <>
                      <SparkleIcon size={17} />
                      <span>
                        {currentPlan ? "Regenerate Life Plan" : "Generate Structured Life Plan"}
                      </span>
                    </>
                  )}
                </button>

                {planStatus === "approved" && (
                  <div className="plan-status-pill approved">
                    ✓ Synced to Workspace
                  </div>
                )}
              </div>
            </div>

            <div className="planner-hero-3d">
              <AIOrb3D />
            </div>
          </div>

          {currentPlan ? (
            <div className="generated-plan-results">
              {/* Strategic Explanation */}
              {currentPlan.explanation && (
                <div className="plan-explanation-box">
                  <Icon3D color="green" size="sm">
                    <SparkleIcon size={16} />
                  </Icon3D>
                  <div>
                    <div className="box-title">AI Architecture Rationale</div>
                    <p>{currentPlan.explanation}</p>
                  </div>
                </div>
              )}

              {/* Goals, Tasks, Habits Grid with Edit/Remove */}
              <div className="plan-breakdown-grid">
                {/* 1. Personalized Goals */}
                <div className="breakdown-card">
                  <div className="breakdown-header">
                    <Icon3D color="green" size="sm">
                      <TargetIcon size={16} />
                    </Icon3D>
                    <h3>Personalized Goals ({currentPlan.goals?.length || 0})</h3>
                  </div>

                  <div className="breakdown-list">
                    {(currentPlan.goals || []).map((g, i) => (
                      <div key={i} className="breakdown-item">
                        <div className="item-top-row">
                          <strong>{g.title}</strong>
                          <div className="item-review-actions">
                            <button
                              type="button"
                              onClick={() => handleOpenEditItem("goals", i, g)}
                              title="Edit goal"
                            >
                              Edit
                            </button>
                            <button
                              type="button"
                              className="remove"
                              onClick={() => handleRemovePlanItem("goals", i)}
                              title="Remove from plan"
                            >
                              ×
                            </button>
                          </div>
                        </div>
                        {g.description && <p>{g.description}</p>}
                        <div className="item-meta">
                          <span className="tag">{g.category || "General"}</span>
                          <span className={`tag priority ${g.priority}`}>
                            {g.priority || "medium"}
                          </span>
                        </div>
                      </div>
                    ))}
                    {(!currentPlan.goals || currentPlan.goals.length === 0) && (
                      <p className="empty-subnote">No goals in draft plan.</p>
                    )}
                  </div>
                </div>

                {/* 2. Daily Tasks */}
                <div className="breakdown-card">
                  <div className="breakdown-header">
                    <Icon3D color="blue" size="sm">
                      <CheckSquareIcon size={16} />
                    </Icon3D>
                    <h3>Daily Tasks ({currentPlan.tasks?.length || 0})</h3>
                  </div>

                  <div className="breakdown-list">
                    {(currentPlan.tasks || []).map((t, i) => (
                      <div key={i} className="breakdown-item">
                        <div className="item-top-row">
                          <strong>{t.title}</strong>
                          <div className="item-review-actions">
                            <button
                              type="button"
                              onClick={() => handleOpenEditItem("tasks", i, t)}
                              title="Edit task"
                            >
                              Edit
                            </button>
                            <button
                              type="button"
                              className="remove"
                              onClick={() => handleRemovePlanItem("tasks", i)}
                              title="Remove from plan"
                            >
                              ×
                            </button>
                          </div>
                        </div>
                        {t.description && <p>{t.description}</p>}
                        <div className="item-meta">
                          <span className="tag time">
                            <ClockIcon size={11} />
                            {t.start_time ? t.start_time.slice(0, 5) : "Anytime"}
                          </span>
                          <span className={`tag priority ${t.priority}`}>
                            {t.priority || "medium"}
                          </span>
                        </div>
                      </div>
                    ))}
                    {(!currentPlan.tasks || currentPlan.tasks.length === 0) && (
                      <p className="empty-subnote">No tasks in draft plan.</p>
                    )}
                  </div>
                </div>

                {/* 3. Suggested Habits */}
                <div className="breakdown-card">
                  <div className="breakdown-header">
                    <Icon3D color="amber" size="sm">
                      <FlameIcon size={16} />
                    </Icon3D>
                    <h3>Suggested Habits ({currentPlan.habits?.length || 0})</h3>
                  </div>

                  <div className="breakdown-list">
                    {(currentPlan.habits || []).map((h, i) => (
                      <div key={i} className="breakdown-item">
                        <div className="item-top-row">
                          <strong>{h.title}</strong>
                          <div className="item-review-actions">
                            <button
                              type="button"
                              onClick={() => handleOpenEditItem("habits", i, h)}
                              title="Edit habit"
                            >
                              Edit
                            </button>
                            <button
                              type="button"
                              className="remove"
                              onClick={() => handleRemovePlanItem("habits", i)}
                              title="Remove from plan"
                            >
                              ×
                            </button>
                          </div>
                        </div>
                        {h.description && <p>{h.description}</p>}
                        <div className="item-meta">
                          <span className="tag">{h.frequency || "daily"}</span>
                          <span className="tag">{h.target_days || 7}d target</span>
                        </div>
                      </div>
                    ))}
                    {(!currentPlan.habits || currentPlan.habits.length === 0) && (
                      <p className="empty-subnote">No habits in draft plan.</p>
                    )}
                  </div>
                </div>
              </div>

              {/* Daily Schedule Time Blocks + Health Recommendations */}
              <div className="plan-secondary-grid">
                {timeBlocks.length > 0 && (
                  <div className="schedule-blocks-box">
                    <div className="sec-box-header">
                      <Icon3D color="purple" size="sm">
                        <ClockIcon size={16} />
                      </Icon3D>
                      <h4>Daily Time-Block Schedule</h4>
                    </div>
                    <div className="time-blocks-list">
                      {timeBlocks.map((tb, idx) => (
                        <div key={idx} className="time-block-pill">
                          <span className="tb-time">
                            {tb.start_time || "09:00"} – {tb.end_time || "11:00"}
                          </span>
                          <div className="tb-info">
                            <strong>{tb.period || "Focus Block"}</strong>
                            <span>{tb.activity}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {currentPlan.recommendations && (
                  <div className="recommendations-box">
                    <div className="sec-box-header">
                      <Icon3D color="cyan" size="sm">
                        <HealthIcon size={16} />
                      </Icon3D>
                      <h4>Health & Recovery Recommendations</h4>
                    </div>
                    <div className="recs-pills">
                      <div className="rec-pill">
                        <span>Water Goal</span>
                        <strong>{currentPlan.recommendations.water_intake_goal || 8} glasses/day</strong>
                      </div>
                      <div className="rec-pill">
                        <span>Sleep Target</span>
                        <strong>{currentPlan.recommendations.sleep_hours_target || 8} hrs/night</strong>
                      </div>
                      {currentPlan.recommendations.exercise_duration !== undefined && (
                        <div className="rec-pill">
                          <span>Daily Exercise</span>
                          <strong>{currentPlan.recommendations.exercise_duration} mins</strong>
                        </div>
                      )}
                      {currentPlan.recommendations.meditation_time !== undefined && (
                        <div className="rec-pill">
                          <span>Mindfulness</span>
                          <strong>{currentPlan.recommendations.meditation_time} mins</strong>
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>

              {/* Approval Bar */}
              <div className="plan-approval-bar">
                <div>
                  <h4>Ready to activate this schedule?</h4>
                  <p>
                    Edit or remove any item above, then click Approve to commit directly to your database.
                  </p>
                </div>
                <div className="approval-btn-group">
                  <button
                    type="button"
                    className="btn-secondary"
                    onClick={handleGeneratePlan}
                    disabled={generatingPlan}
                  >
                    Regenerate
                  </button>
                  <button
                    type="button"
                    className="approve-plan-btn"
                    onClick={handleApprovePlan}
                    disabled={approvingPlan || planStatus === "approved"}
                  >
                    {planStatus === "approved"
                      ? "✓ Plan Activated"
                      : approvingPlan
                      ? "Committing Plan..."
                      : "Approve & Apply to Workspace"}
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <EmptyState3D
              imageSrc={aiCore3dImg}
              title="No AI Life Plan Draft Yet"
              description="Click 'Generate Structured Life Plan' above to create synchronized goals, scheduled tasks, habits, and wellness targets."
              actionLabel="Generate Life Plan"
              onAction={handleGeneratePlan}
            />
          )}
        </div>
      )}

      {/* TAB 2: AI LIFE COACH CHAT */}
      {activeTab === "chat" && (
        <div className="ai-chat-container-card">
          <div className="ai-chat-header">
            <div className="chat-title-group">
              <div className="ai-chat-avatar-glow">
                <SparkleIcon size={17} />
              </div>
              <div>
                <h3>Gemini Personal Life Coach</h3>
                <span className="status-live">● Context-Aware Memory Active</span>
              </div>
            </div>

            {messages.length > 0 && (
              <button
                type="button"
                className="clear-chat-btn"
                onClick={handleClearChat}
              >
                Clear History
              </button>
            )}
          </div>

          <div className="ai-messages-scroll-area">
            {messages.length === 0 ? (
              <div className="chat-welcome-box">
                <AIOrb3D compact />
                <h3>Ask anything about your day or goals</h3>
                <p>
                  Your coach reads your Life Profile preferences and productivity targets to give personalized, practical guidance.
                </p>

                <div className="quick-prompts-grid">
                  {QUICK_PROMPTS.map((prompt, i) => (
                    <button
                      type="button"
                      key={i}
                      className="quick-prompt-btn"
                      onClick={() => handleSendMessage(null, prompt)}
                    >
                      {prompt}
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              messages.map((m) => (
                <ChatMessage key={m.id} message={m.text} type={m.type} />
              ))
            )}

            {sendingMessage && (
              <div className="chat-thinking-bubble">
                <span className="dot" />
                <span className="dot" />
                <span className="dot" />
                <span className="thinking-text">Gemini is synthesizing...</span>
              </div>
            )}
            <div ref={chatBottomRef} />
          </div>

          <form onSubmit={handleSendMessage} className="ai-chat-input-bar">
            <input
              type="text"
              placeholder="Ask for daily focus strategies, schedule tweaks, or habit tips..."
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              disabled={sendingMessage}
            />
            <button
              type="submit"
              className="send-msg-btn"
              disabled={!message.trim() || sendingMessage}
              aria-label="Send message"
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                <line x1="22" y1="2" x2="11" y2="13" />
                <polygon points="22 2 15 22 11 13 2 9 22 2" />
              </svg>
            </button>
          </form>
        </div>
      )}

      {/* INLINE REVIEW ITEM EDIT MODAL */}
      {editingItem && (
        <div className="ai-edit-backdrop" onClick={() => setEditingItem(null)}>
          <div className="ai-edit-modal" onClick={(e) => e.stopPropagation()}>
            <div className="ai-edit-header">
              <h3>Edit Plan Item</h3>
              <button
                type="button"
                className="close-btn"
                onClick={() => setEditingItem(null)}
              >
                ×
              </button>
            </div>
            <form onSubmit={handleSaveEditItem} className="ai-edit-form">
              <div className="form-group">
                <label>Title</label>
                <input
                  type="text"
                  required
                  value={editingItem.data.title || ""}
                  onChange={(e) =>
                    setEditingItem({
                      ...editingItem,
                      data: { ...editingItem.data, title: e.target.value },
                    })
                  }
                />
              </div>

              <div className="form-group">
                <label>Description</label>
                <textarea
                  rows="3"
                  value={editingItem.data.description || ""}
                  onChange={(e) =>
                    setEditingItem({
                      ...editingItem,
                      data: { ...editingItem.data, description: e.target.value },
                    })
                  }
                />
              </div>

              {editingItem.section !== "habits" ? (
                <div className="form-group">
                  <label>Priority</label>
                  <select
                    value={editingItem.data.priority || "medium"}
                    onChange={(e) =>
                      setEditingItem({
                        ...editingItem,
                        data: { ...editingItem.data, priority: e.target.value },
                      })
                    }
                  >
                    <option value="low">Low</option>
                    <option value="medium">Medium</option>
                    <option value="high">High</option>
                  </select>
                </div>
              ) : (
                <div className="form-group">
                  <label>Frequency</label>
                  <select
                    value={editingItem.data.frequency || "daily"}
                    onChange={(e) =>
                      setEditingItem({
                        ...editingItem,
                        data: { ...editingItem.data, frequency: e.target.value },
                      })
                    }
                  >
                    <option value="daily">Daily</option>
                    <option value="weekly">Weekly</option>
                  </select>
                </div>
              )}

              <div className="ai-edit-actions">
                <button
                  type="button"
                  className="btn-secondary"
                  onClick={() => setEditingItem(null)}
                >
                  Cancel
                </button>
                <button type="submit" className="btn-primary">
                  Save Change
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default AIPlanner;
