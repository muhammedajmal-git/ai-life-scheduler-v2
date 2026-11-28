import { useState, useEffect, useRef } from "react";
import { useLocation } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import {
  getNotifications,
  markNotificationAsRead,
  generateNotifications,
} from "../../services/notificationsService";
import { BellIcon } from "../Icons/AppIcons";
import { showToast } from "../../utils/alerts";
import "./Navbar.css";

const PAGE_TITLES = {
  "/dashboard": { title: "Dashboard", subtitle: "Your daily command center" },
  "/profile": { title: "Life Profile", subtitle: "Personal preferences & lifestyle calibration" },
  "/goals": { title: "Goals & Milestones", subtitle: "Long-term aspirations and progress" },
  "/tasks": { title: "Tasks", subtitle: "Prioritized agenda and execution" },
  "/habits": { title: "Habits & Rituals", subtitle: "Daily streaks and behavioral consistency" },
  "/ai-planner": { title: "AI Life Architect", subtitle: "Intelligent schedule generation & coaching" },
  "/calendar": { title: "Calendar & Schedule", subtitle: "Monthly, weekly, and time-blocked views" },
  "/analytics": { title: "Analytics", subtitle: "Quantitative productivity & wellness telemetry" },
  "/health": { title: "Health & Wellness", subtitle: "Hydration, sleep, exercise, and mindfulness" },
  "/settings": { title: "Settings", subtitle: "Account controls, AI mode, and security" },
};

function Navbar({ onMenuClick }) {
  const { user } = useAuth();
  const location = useLocation();
  const notifRef = useRef(null);

  const [notifications, setNotifications] = useState([]);
  const [showDropdown, setShowDropdown] = useState(false);
  const [refreshingNotifs, setRefreshingNotifs] = useState(false);

  const currentPage = PAGE_TITLES[location.pathname] || {
    title: "AI Life Scheduler",
    subtitle: "Personal life operating system",
  };

  const displayName =
    user?.first_name
      ? `${user.first_name} ${user.last_name || ""}`.trim()
      : user?.username || "User";
  const initial = displayName.charAt(0).toUpperCase();
  const roleLabel =
    user?.role === 1 ? "Administrator" : user?.role === 3 ? "Staff Member" : "Personal Account";

  useEffect(() => {
    let active = true;
    getNotifications()
      .then((data) => {
        if (active) {
          setNotifications(Array.isArray(data) ? data : data?.results || []);
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [location.pathname]);

  useEffect(() => {
    function handleClickOutside(event) {
      if (notifRef.current && !notifRef.current.contains(event.target)) {
        setShowDropdown(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const unreadCount = notifications.filter((n) => !n.is_read).length;

  const handleMarkRead = async (id) => {
    try {
      await markNotificationAsRead(id);
      setNotifications((prev) =>
        prev.map((n) => (n.id === id ? { ...n, is_read: true } : n))
      );
    } catch (err) {
      console.error("Mark read failed:", err);
    }
  };

  const handleRefreshReminders = async () => {
    try {
      setRefreshingNotifs(true);
      await generateNotifications();
      const data = await getNotifications();
      setNotifications(Array.isArray(data) ? data : data?.results || []);
      showToast("Reminders refreshed");
    } catch {
      showToast("Unable to check reminders right now", "warning");
    } finally {
      setRefreshingNotifs(false);
    }
  };

  return (
    <header className="navbar">
      <div className="navbar-left">
        <button
          type="button"
          className="navbar-menu-button"
          onClick={onMenuClick}
          aria-label="Open navigation menu"
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
            <line x1="3" y1="6" x2="21" y2="6" />
            <line x1="3" y1="12" x2="21" y2="12" />
            <line x1="3" y1="18" x2="21" y2="18" />
          </svg>
        </button>

        <div className="navbar-page-title">
          <h1>{currentPage.title}</h1>
          <span>{currentPage.subtitle}</span>
        </div>
      </div>

      <div className="navbar-right">
        <div className="navbar-notif-wrapper" ref={notifRef}>
          <button
            type="button"
            className={`navbar-notification ${unreadCount > 0 ? "has-unread" : ""}`}
            onClick={() => setShowDropdown((prev) => !prev)}
            aria-label="Notifications"
          >
            <BellIcon size={18} />
            {unreadCount > 0 && (
              <span className="notification-badge">
                {unreadCount > 9 ? "9+" : unreadCount}
              </span>
            )}
          </button>

          {showDropdown && (
            <div className="navbar-notif-dropdown">
              <div className="notif-dropdown-header">
                <div>
                  <strong>Notifications</strong>
                  <span className="notif-subcount">{unreadCount} unread</span>
                </div>
                <button
                  type="button"
                  className="notif-refresh-btn"
                  onClick={handleRefreshReminders}
                  disabled={refreshingNotifs}
                >
                  {refreshingNotifs ? "Checking..." : "Check reminders"}
                </button>
              </div>

              <div className="notif-dropdown-list">
                {notifications.length === 0 ? (
                  <div className="notif-empty">
                    You are all caught up. No pending reminders.
                  </div>
                ) : (
                  notifications.slice(0, 7).map((n) => (
                    <button
                      type="button"
                      key={n.id}
                      className={`notif-item ${n.is_read ? "read" : "unread"}`}
                      onClick={() => handleMarkRead(n.id)}
                    >
                      <div className="notif-item-top">
                        <span className="notif-title">{n.title}</span>
                        {!n.is_read && <span className="unread-dot" />}
                      </div>
                      <p className="notif-message">{n.message}</p>
                    </button>
                  ))
                )}
              </div>
            </div>
          )}
        </div>

        <div className="navbar-user">
          <div className="navbar-avatar">{initial}</div>

          <div className="navbar-user-info">
            <strong>{displayName}</strong>
            <span>{roleLabel}</span>
          </div>
        </div>
      </div>
    </header>
  );
}

export default Navbar;
