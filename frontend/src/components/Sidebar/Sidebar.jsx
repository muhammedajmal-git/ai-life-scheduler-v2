import { NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { showConfirm } from "../../utils/alerts";
import {
  DashboardIcon,
  ProfileIcon,
  TargetIcon,
  CheckSquareIcon,
  FlameIcon,
  SparkleIcon,
  CalendarIcon,
  AnalyticsIcon,
  HealthIcon,
  SettingsIcon,
  LogoutIcon,
} from "../Icons/AppIcons";
import "./Sidebar.css";

function Sidebar({ isOpen, collapsed, onToggleCollapse, onClose }) {
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  const handleLogout = async () => {
    const result = await showConfirm(
      "You can sign back in anytime to continue where you left off.",
      "Sign out of your account?",
      "Sign Out"
    );

    if (!result.isConfirmed) {
      return;
    }

    await logout();
    navigate("/login");
  };

  const menuGroups = [
    {
      title: "WORKSPACE",
      items: [
        { path: "/dashboard", icon: <DashboardIcon size={18} />, label: "Dashboard" },
        { path: "/profile", icon: <ProfileIcon size={18} />, label: "Life Profile" },
        { path: "/ai-planner", icon: <SparkleIcon size={18} />, label: "AI Planner", badge: "AI" },
      ],
    },
    {
      title: "EXECUTION",
      items: [
        { path: "/goals", icon: <TargetIcon size={18} />, label: "Goals" },
        { path: "/tasks", icon: <CheckSquareIcon size={18} />, label: "Tasks" },
        { path: "/habits", icon: <FlameIcon size={18} />, label: "Habits" },
        { path: "/calendar", icon: <CalendarIcon size={18} />, label: "Calendar" },
      ],
    },
    {
      title: "INSIGHTS & SYSTEM",
      items: [
        { path: "/analytics", icon: <AnalyticsIcon size={18} />, label: "Analytics" },
        { path: "/health", icon: <HealthIcon size={18} />, label: "Health" },
        { path: "/settings", icon: <SettingsIcon size={18} />, label: "Settings" },
      ],
    },
  ];

  const displayName =
    user?.first_name
      ? `${user.first_name} ${user.last_name || ""}`.trim()
      : user?.username || "User";
  const initial = displayName.charAt(0).toUpperCase();
  const roleLabel =
    user?.role === 1 ? "Administrator" : user?.role === 3 ? "Staff Member" : "Personal Pro";

  return (
    <>
      {isOpen && (
        <div className="sidebar-overlay" onClick={onClose} />
      )}

      <aside
        className={`sidebar ${isOpen ? "sidebar-open" : ""} ${
          collapsed ? "sidebar-collapsed" : ""
        }`}
      >
        {/* Top Brand Header */}
        <div className="sidebar-logo">
          <div className="logo-mark-3d">
            <SparkleIcon size={19} />
          </div>

          {!collapsed && (
            <div className="sidebar-brand-text">
              <h2>AI Life</h2>
              <span>Scheduler</span>
            </div>
          )}

          <button
            type="button"
            className="sidebar-collapse-btn"
            onClick={onToggleCollapse}
            aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          >
            {collapsed ? "›" : "‹"}
          </button>

          <button
            type="button"
            className="sidebar-close"
            onClick={onClose}
            aria-label="Close sidebar"
          >
            ×
          </button>
        </div>

        {/* User Card */}
        <div className="sidebar-user" title={displayName}>
          <div className="sidebar-avatar">{initial}</div>

          {!collapsed && (
            <div className="sidebar-user-info">
              <strong>{displayName}</strong>
              <span>{roleLabel}</span>
            </div>
          )}
        </div>

        {/* Grouped Navigation */}
        <nav className="sidebar-nav" aria-label="Main navigation">
          {menuGroups.map((group) => (
            <div key={group.title} className="sidebar-group">
              {!collapsed && (
                <p className="sidebar-section-title">{group.title}</p>
              )}

              {group.items.map((item) => (
                <NavLink
                  key={item.path}
                  to={item.path}
                  onClick={onClose}
                  title={collapsed ? item.label : undefined}
                  className={({ isActive }) =>
                    `sidebar-link ${isActive ? "active" : ""}`
                  }
                >
                  <span className="sidebar-icon">{item.icon}</span>
                  {!collapsed && <span className="sidebar-label">{item.label}</span>}
                  {!collapsed && item.badge && (
                    <span className="sidebar-ai-tag">{item.badge}</span>
                  )}
                </NavLink>
              ))}
            </div>
          ))}
        </nav>

        {/* Bottom Logout */}
        <div className="sidebar-bottom">
          <button
            type="button"
            className="sidebar-logout"
            onClick={handleLogout}
            title={collapsed ? "Sign Out" : undefined}
          >
            <span className="sidebar-icon">
              <LogoutIcon size={18} />
            </span>
            {!collapsed && <span>Sign Out</span>}
          </button>
        </div>
      </aside>
    </>
  );
}

export default Sidebar;
