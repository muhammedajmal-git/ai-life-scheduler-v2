import { Suspense, lazy } from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";

import ProtectedRoute from "./components/ProtectedRoute";
import AdminRoute from "./components/AdminRoute";
import UserLayout from "./layouts/UserLayout/UserLayout";

const Home = lazy(() => import("./pages/public/Home"));
const Login = lazy(() => import("./pages/auth/Login"));
const Signup = lazy(() => import("./pages/auth/Signup"));

const Dashboard = lazy(() => import("./pages/user/Dashboard"));
const LifeProfile = lazy(() => import("./pages/user/LifeProfile/LifeProfile"));
const AIPlanner = lazy(() => import("./pages/user/AIPlanner/AIPlanner"));
const GoalsPage = lazy(() => import("./pages/user/Goals/GoalsPage"));
const TasksPage = lazy(() => import("./pages/user/Tasks/TasksPage"));
const HabitsPage = lazy(() => import("./pages/user/Habits/HabitsPage"));
const CalendarPage = lazy(() => import("./pages/user/Calendar/CalendarPage"));
const HealthPage = lazy(() => import("./pages/user/Health/HealthPage"));
const AnalyticsPage = lazy(() => import("./pages/user/Analytics/AnalyticsPage"));
const SettingsPage = lazy(() => import("./pages/user/Settings/SettingsPage"));

function AdminDashboard() {
  return (
    <div style={{ padding: "40px", maxWidth: "900px", margin: "0 auto" }}>
      <h1>Admin Dashboard</h1>
      <p>Administrative platform overview and user management controls.</p>
    </div>
  );
}

function PageLoader() {
  return (
    <div className="route-suspense-loader">
      <div className="spinner" />
      <span>Loading workspace...</span>
    </div>
  );
}

function App() {
  return (
    <BrowserRouter>
      <Suspense fallback={<PageLoader />}>
        <Routes>
          {/* Public Routes */}
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<Signup />} />

          {/* Protected User Routes */}
          <Route element={<ProtectedRoute />}>
            <Route element={<UserLayout />}>
              <Route path="/dashboard" element={<Dashboard />} />
              <Route path="/profile" element={<LifeProfile />} />
              <Route path="/goals" element={<GoalsPage />} />
              <Route path="/tasks" element={<TasksPage />} />
              <Route path="/habits" element={<HabitsPage />} />
              <Route path="/ai-planner" element={<AIPlanner />} />
              <Route path="/calendar" element={<CalendarPage />} />
              <Route path="/analytics" element={<AnalyticsPage />} />
              <Route path="/health" element={<HealthPage />} />
              <Route path="/settings" element={<SettingsPage />} />
            </Route>
          </Route>

          {/* Protected Admin Routes */}
          <Route element={<AdminRoute />}>
            <Route path="/admin" element={<AdminDashboard />} />
          </Route>

          {/* Fallback */}
          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Routes>
      </Suspense>
    </BrowserRouter>
  );
}

export default App;
