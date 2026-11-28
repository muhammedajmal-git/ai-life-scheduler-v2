import { useState, useEffect } from "react";
import { Outlet, NavLink } from "react-router-dom";

import Sidebar from "../../components/Sidebar/Sidebar";
import Navbar from "../../components/Navbar/Navbar";
import {
  DashboardIcon,
  CheckSquareIcon,
  SparkleIcon,
  TargetIcon,
  CalendarIcon,
} from "../../components/Icons/AppIcons";

import "./UserLayout.css";

function UserLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(() => {
    try {
      return localStorage.getItem("sidebar_collapsed") === "true";
    } catch {
      return false;
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem("sidebar_collapsed", String(collapsed));
    } catch {
      // ignore storage failure
    }
  }, [collapsed]);

  return (
    <div className={`user-layout ${collapsed ? "layout-collapsed" : ""}`}>
      <Sidebar
        isOpen={sidebarOpen}
        collapsed={collapsed}
        onToggleCollapse={() => setCollapsed((prev) => !prev)}
        onClose={() => setSidebarOpen(false)}
      />

      <div className="user-layout-main">
        <Navbar onMenuClick={() => setSidebarOpen(true)} />

        <main className="user-layout-content">
          <div className="user-layout-container">
            <Outlet />
          </div>
        </main>
      </div>

      {/* Compact Mobile Bottom Dock */}
      <nav className="mobile-bottom-nav" aria-label="Quick mobile navigation">
        <NavLink
          to="/dashboard"
          className={({ isActive }) => `mobile-nav-tab ${isActive ? "active" : ""}`}
        >
          <DashboardIcon size={20} />
          <span>Home</span>
        </NavLink>

        <NavLink
          to="/tasks"
          className={({ isActive }) => `mobile-nav-tab ${isActive ? "active" : ""}`}
        >
          <CheckSquareIcon size={20} />
          <span>Tasks</span>
        </NavLink>

        <NavLink
          to="/ai-planner"
          className={({ isActive }) => `mobile-nav-tab mobile-nav-ai ${isActive ? "active" : ""}`}
        >
          <div className="mobile-ai-pill">
            <SparkleIcon size={20} />
          </div>
          <span>AI</span>
        </NavLink>

        <NavLink
          to="/goals"
          className={({ isActive }) => `mobile-nav-tab ${isActive ? "active" : ""}`}
        >
          <TargetIcon size={20} />
          <span>Goals</span>
        </NavLink>

        <NavLink
          to="/calendar"
          className={({ isActive }) => `mobile-nav-tab ${isActive ? "active" : ""}`}
        >
          <CalendarIcon size={20} />
          <span>Schedule</span>
        </NavLink>
      </nav>
    </div>
  );
}

export default UserLayout;
