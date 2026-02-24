import { useCallback, useEffect, useMemo, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { FiLogOut, FiRefreshCw, FiSettings } from "react-icons/fi";
import CreateTask from "../Tasks/CreateTask";
import TaskList from "../Tasks/TaskList";
import FetchState from "../Common/FetchState";
import { authService } from "../../services/authService";
import { taskService } from "../../services/taskService";
import { useToast } from "../../hooks/useToast";
import { FETCH_STATUS } from "../../constants/fetchConstraints";
import { clearCredentials } from "../../../redux/slices/authSlice";
import { clearUsers, setUserError, setUserFetchStatus, setUsers } from "../../../redux/slices/userSlice";
import {
  addTask,
  clearTasks,
  removeTask,
  setTaskError,
  setTaskFetchStatus,
  setTasks,
  updateTask,
} from "../../../redux/slices/taskSlice";
import "./AdminDashboard.css";

function AdminDashboard() {
  const dispatch = useDispatch();
  const { showError, showSuccess } = useToast();
  const [isCreating, setIsCreating] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [deletingTaskId, setDeletingTaskId] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");

  const authUser = useSelector((state) => state.auth.user);
  const users = useSelector((state) => state.users.items);
  const userFetchStatus = useSelector((state) => state.users.fetchStatus);
  const userError = useSelector((state) => state.users.error);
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
    const totalUsers = users.length;

    return { totalTasks, completedTasks, pendingTasks, expiredTasks, totalUsers };
  }, [tasks, users]);

  const loadUsers = useCallback(async () => {
    dispatch(setUserFetchStatus(FETCH_STATUS.PENDING));
    dispatch(setUserError(""));

    try {
      const response = await authService.getUsers({ role: "EMPLOYEE" });
      dispatch(setUsers(response.users || []));
    } catch (error) {
      dispatch(setUserError(error.message || "Failed to load users"));
      showError(error.message || "Failed to load users");
    }
  }, [dispatch, showError]);

  const loadTasks = useCallback(async () => {
    dispatch(setTaskFetchStatus(FETCH_STATUS.PENDING));
    dispatch(setTaskError(""));

    try {
      const response = await taskService.getAllTasks();
      dispatch(setTasks(response.tasks || []));
    } catch (error) {
      dispatch(setTaskError(error.message || "Failed to load tasks"));
      showError(error.message || "Failed to load tasks");
    }
  }, [dispatch, showError]);

  useEffect(() => {
    loadUsers();
  }, [loadUsers]);

  useEffect(() => {
    loadTasks();
  }, [loadTasks]);

  const handleLogout = async () => {
    setIsLoggingOut(true);
    try {
      await authService.logout();
    } catch (error) {
      showError(error.message || "Logout request failed");
    } finally {
      dispatch(clearCredentials());
      dispatch(clearTasks());
      dispatch(clearUsers());
      setIsLoggingOut(false);
    }
  };

  const handleRefresh = async () => {
    setIsRefreshing(true);
    await Promise.all([loadUsers(), loadTasks()]);
    setIsRefreshing(false);
  };

  const handleCreateTask = async (payload) => {
    if (!payload.assignedTo) {
      showError("Please select an employee.");
      return false;
    }

    if (!payload.deadline || Number.isNaN(new Date(payload.deadline).getTime())) {
      showError("Please select a valid future deadline.");
      return false;
    }

    setIsCreating(true);

    try {
      const response = await taskService.createTask(payload);
      dispatch(addTask(response.task));
      showSuccess(response.message || "Task created");
      return true;
    } catch (error) {
      const fieldErrors = error.details ? Object.values(error.details) : [];
      showError(fieldErrors[0] || error.message || "Failed to create task");
      return false;
    } finally {
      setIsCreating(false);
    }
  };

  const handleStatusChange = async (taskId, status) => {
    try {
      const response = await taskService.updateTaskStatus(taskId, status);
      dispatch(updateTask(response.task));
      showSuccess(response.message || "Task status updated");
    } catch (error) {
      showError(error.message || "Failed to update status");
    }
  };

  const handleEditTask = async (taskId, payload) => {
    if (!payload.assignedTo) {
      showError("Please select an employee.");
      return false;
    }

    if (!payload.deadline || Number.isNaN(new Date(payload.deadline).getTime())) {
      showError("Please select a valid future deadline.");
      return false;
    }

    try {
      const response = await taskService.updateTask(taskId, payload);
      dispatch(updateTask(response.task));
      showSuccess(response.message || "Task updated");
      return true;
    } catch (error) {
      const fieldErrors = error.details ? Object.values(error.details) : [];
      showError(fieldErrors[0] || error.message || "Failed to update task");
      return false;
    }
  };

  const handleDeleteTask = async (taskId) => {
    setDeletingTaskId(taskId);
    try {
      const response = await taskService.deleteTask(taskId);
      dispatch(removeTask(taskId));
      showSuccess(response.message || "Task deleted");
    } catch (error) {
      showError(error.message || "Failed to delete task");
    } finally {
      setDeletingTaskId("");
    }
  };

  return (
    <main className="dashboard-page">
      <header className="dashboard-topbar">
        <div className="dashboard-title">
          <FiSettings />
          <div>
            <h1>Admin Dashboard</h1>
            <p>
              Welcome {authUser?.name} ({authUser?.email})
            </p>
          </div>
        </div>

        <div className="dashboard-actions">
          <button type="button" className="action-btn light-btn" onClick={handleRefresh} disabled={isRefreshing}>
            <span className="btn-with-loader">
              {isRefreshing ? <span className="clip-loader" aria-hidden="true" /> : <FiRefreshCw />}
              {isRefreshing ? "Refreshing..." : "Refresh"}
            </span>
          </button>
          <button type="button" className="action-btn danger-btn" onClick={handleLogout} disabled={isLoggingOut}>
            <span className="btn-with-loader">
              {isLoggingOut ? <span className="clip-loader" aria-hidden="true" /> : <FiLogOut />}
              {isLoggingOut ? "Logging out..." : "Logout"}
            </span>
          </button>
        </div>
      </header>

      <section className="dashboard-stats-grid">
        <article className="stats-card">
          <p>Total Tasks</p>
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
        <article className="stats-card">
          <p>Total Users</p>
          <h3>{dashboardStats.totalUsers}</h3>
        </article>
      </section>

      <section className="dashboard-content">
        <div className="left-column">
          {userFetchStatus === FETCH_STATUS.PENDING ? (
            <FetchState status={FETCH_STATUS.PENDING} pendingText="Loading users..." />
          ) : userFetchStatus === FETCH_STATUS.FAILURE ? (
            <FetchState status={FETCH_STATUS.FAILURE} error={userError} />
          ) : (
            <CreateTask users={users} isSubmitting={isCreating} onCreateTask={handleCreateTask} />
          )}
        </div>

        <div className="right-column">
          <div className="task-toolbar">
            <h3>All Tasks</h3>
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
              canDelete
              canEdit
              users={users}
              deletingTaskId={deletingTaskId}
              onStatusChange={handleStatusChange}
              onDeleteTask={handleDeleteTask}
              onEditTask={handleEditTask}
            />
          )}
        </div>
      </section>
    </main>
  );
}

export default AdminDashboard;
