import { useSelector } from "react-redux";
import { Navigate, Route, Routes } from "react-router-dom";
import Login from "./components/Login/Login";
import AdminDashboard from "./components/Dashboard/AdminDashboard";
import EmployeeDashboard from "./components/Dashboard/EmployeeDashboard";
import FetchState from "./components/Common/FetchState";
import PageNotFound from "./components/Common/PageNotFound";
import TaskDetails from "./components/Tasks/TaskDetails";
import useGetCurrentUser from "./components/customHooks/getCurrentUser";
import { FETCH_STATUS } from "./constants/fetchConstraints";
import "./App.css";

const getDashboardPath = (user) => {
  if (user?.role === "ADMIN") {
    return "/admin/dashboard";
  }

  return "/employee/dashboard";
};

function App() {
  useGetCurrentUser();
  const { user, isAuthenticated, fetchStatus } = useSelector((state) => state.auth);

  if (fetchStatus === FETCH_STATUS.PENDING) {
    return (
      <div className="app-loader-container">
        <FetchState status={FETCH_STATUS.PENDING} pendingText="Loading your dashboard..." />
      </div>
    );
  }

  return (
    <Routes>
      <Route
        path="/"
        element={
          isAuthenticated ? <Navigate to={getDashboardPath(user)} replace /> : <Navigate to="/login" replace />
        }
      />

      <Route
        path="/login"
        element={isAuthenticated ? <Navigate to={getDashboardPath(user)} replace /> : <Login />}
      />

      <Route
        path="/dashboard"
        element={
          isAuthenticated ? <Navigate to={getDashboardPath(user)} replace /> : <Navigate to="/login" replace />
        }
      />

      <Route
        path="/admin/dashboard"
        element={
          isAuthenticated && user?.role === "ADMIN" ? (
            <AdminDashboard />
          ) : (
            <Navigate to={isAuthenticated ? "/employee/dashboard" : "/login"} replace />
          )
        }
      />

      <Route
        path="/employee/dashboard"
        element={
          isAuthenticated && user?.role !== "ADMIN" ? (
            <EmployeeDashboard />
          ) : (
            <Navigate to={isAuthenticated ? "/admin/dashboard" : "/login"} replace />
          )
        }
      />

      <Route
        path="/tasks/:taskId"
        element={isAuthenticated ? <TaskDetails /> : <Navigate to="/login" replace />}
      />

      <Route path="*" element={<PageNotFound />} />
    </Routes>
  );
}

export default App;
