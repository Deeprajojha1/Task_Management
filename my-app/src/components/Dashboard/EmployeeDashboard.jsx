import { useCallback, useEffect, useMemo, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { FiLogOut, FiRefreshCw, FiUserCheck } from "react-icons/fi";
import TaskList from "../Tasks/TaskList";
import FetchState from "../Common/FetchState";
import { authService } from "../../services/authService";
import { taskService } from "../../services/taskService";
import { useToast } from "../../hooks/useToast";
import { FETCH_STATUS } from "../../constants/fetchConstraints";
import { clearCredentials } from "../../../redux/slices/authSlice";
import { clearTasks, setTaskError, setTaskFetchStatus, setTasks, updateTask } from "../../../redux/slices/taskSlice";
import "./EmployeeDashboard.css";

function EmployeeDashboard() {
  const dispatch = useDispatch();
  const { showError, showSuccess } = useToast();
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [statusFilter, setStatusFilter] = useState("ALL");

  const authUser = useSelector((state) => state.auth.user);
  const tasks = useSelector((state) => state.tasks.items);
  const taskFetchStatus = useSelector((state) => state.tasks.fetchStatus);
  const taskError = useSelector((state) => state.tasks.error);
  const filteredTasks = useMemo(() => {
    if (statusFilter === "ALL") {
      return tasks;
    }

    return tasks.filter((task) => task.status === statusFilter);
  }, [tasks, statusFilter]);
  const dashboardStats = useMemo(() => {
    const totalTasks = tasks.length;
    const completedTasks = tasks.filter((task) => task.status === "COMPLETED").length;
    const pendingTasks = tasks.filter((task) => task.status === "PENDING").length;
    const expiredTasks = tasks.filter((task) => task.status === "EXPIRED").length;

    return { totalTasks, completedTasks, pendingTasks, expiredTasks };
  }, [tasks]);

  const loadMyTasks = useCallback(async () => {
    dispatch(setTaskFetchStatus(FETCH_STATUS.PENDING));
    dispatch(setTaskError(""));

    try {
      const response = await taskService.getMyTasks();
      dispatch(setTasks(response.tasks || []));
    } catch (error) {
      dispatch(setTaskError(error.message || "Failed to load your tasks"));
      showError(error.message || "Failed to load your tasks");
    }
  }, [dispatch, showError]);

  useEffect(() => {
    loadMyTasks();
  }, [loadMyTasks]);

  const handleLogout = async () => {
    setIsLoggingOut(true);
    try {
      await authService.logout();
    } catch (error) {
      showError(error.message || "Logout request failed");
    } finally {
      dispatch(clearCredentials());
      dispatch(clearTasks());
      setIsLoggingOut(false);
    }
  };

  const handleRefresh = async () => {
    setIsRefreshing(true);
    await loadMyTasks();
    setIsRefreshing(false);
  };

  const handleStatusChange = async (taskId, status) => {
    try {
      const response = await taskService.updateTaskStatus(taskId, status);
      dispatch(updateTask(response.task));
      showSuccess(response.message || "Status updated");
    } catch (error) {
      showError(error.message || "Failed to update status");
    }
  };

  return (
    <main className="employee-page">
      <header className="employee-topbar">
        <div className="employee-title">
          <FiUserCheck />
          <div>
            <h1>Employee Dashboard</h1>
            <p>
              Welcome {authUser?.name} ({authUser?.email})
            </p>
          </div>
        </div>

        <div className="employee-actions">
          <button type="button" className="employee-btn light-btn" onClick={handleRefresh} disabled={isRefreshing}>
            <span className="btn-with-loader">
              {isRefreshing ? <span className="clip-loader" aria-hidden="true" /> : <FiRefreshCw />}
              {isRefreshing ? "Refreshing..." : "Refresh"}
            </span>
          </button>
          <button type="button" className="employee-btn danger-btn" onClick={handleLogout} disabled={isLoggingOut}>
            <span className="btn-with-loader">
              {isLoggingOut ? <span className="clip-loader" aria-hidden="true" /> : <FiLogOut />}
              {isLoggingOut ? "Logging out..." : "Logout"}
            </span>
          </button>
        </div>
      </header>

      <section className="dashboard-stats-grid">
        <article className="stats-card">
          <p>My Tasks</p>
          <h3>{dashboardStats.totalTasks}</h3>
        </article>
        <article className="stats-card">
          <p>Completed Tasks</p>
          <h3>{dashboardStats.completedTasks}</h3>
        </article>
        <article className="stats-card">
          <p>Pending Tasks</p>
          <h3>{dashboardStats.pendingTasks}</h3>
        </article>
        <article className="stats-card">
          <p>Expired Tasks</p>
          <h3>{dashboardStats.expiredTasks}</h3>
        </article>
      </section>

      <section className="employee-body">
        <div className="task-toolbar">
          <h3>My Tasks</h3>
          <select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)}>
            <option value="ALL">All</option>
            <option value="PENDING">Pending</option>
            <option value="IN_PROGRESS">In Progress</option>
            <option value="COMPLETED">Completed</option>
            <option value="EXPIRED">Expired</option>
          </select>
        </div>

        {taskFetchStatus === FETCH_STATUS.PENDING ? (
          <FetchState status={FETCH_STATUS.PENDING} pendingText="Loading tasks..." />
        ) : taskFetchStatus === FETCH_STATUS.FAILURE ? (
          <FetchState status={FETCH_STATUS.FAILURE} error={taskError} />
        ) : (
          <TaskList
            tasks={filteredTasks}
            canDelete={false}
            canEdit={false}
            onStatusChange={handleStatusChange}
          />
        )}
      </section>
    </main>
  );
}

export default EmployeeDashboard;
