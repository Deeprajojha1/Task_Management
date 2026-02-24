import { useCallback, useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { FiArrowLeft, FiCalendar, FiCheckSquare, FiUser } from "react-icons/fi";
import { useSelector } from "react-redux";
import FetchState from "../Common/FetchState";
import { FETCH_STATUS } from "../../constants/fetchConstraints";
import { taskService } from "../../services/taskService";
import { useToast } from "../../hooks/useToast";
import "./TaskDetails.css";

const toReadableDate = (value) => {
  if (!value) {
    return "N/A";
  }

  return new Date(value).toLocaleString();
};

const getDashboardPath = (user) => {
  if (user?.role === "ADMIN") {
    return "/admin/dashboard";
  }

  return "/employee/dashboard";
};

function TaskDetails() {
  const navigate = useNavigate();
  const { taskId } = useParams();
  const { showError, showSuccess } = useToast();
  const { user } = useSelector((state) => state.auth);

  const [task, setTask] = useState(null);
  const [fetchStatus, setFetchStatus] = useState(FETCH_STATUS.PENDING);
  const [error, setError] = useState("");
  const [isUpdating, setIsUpdating] = useState(false);

  const loadTask = useCallback(async () => {
    setFetchStatus(FETCH_STATUS.PENDING);
    setError("");

    try {
      const response = await taskService.getTaskById(taskId);
      setTask(response.task || null);
      setFetchStatus(FETCH_STATUS.SUCCESS);
    } catch (requestError) {
      setError(requestError.message || "Failed to fetch task details");
      setFetchStatus(FETCH_STATUS.FAILURE);
    }
  }, [taskId]);

  useEffect(() => {
    loadTask();
  }, [loadTask]);

  const handleStatusChange = async (status) => {
    if (!task) {
      return;
    }

    setIsUpdating(true);
    try {
      const response = await taskService.updateTaskStatus(taskId, status);
      setTask(response.task || task);
      showSuccess(response.message || "Status updated");
    } catch (requestError) {
      showError(requestError.message || "Failed to update status");
    } finally {
      setIsUpdating(false);
    }
  };

  const handleBack = () => {
    navigate(getDashboardPath(user));
  };

  if (fetchStatus === FETCH_STATUS.PENDING) {
    return (
      <main className="task-details-loader-page">
        <FetchState status={FETCH_STATUS.PENDING} pendingText="Loading task details..." />
      </main>
    );
  }

  return (
    <main className="task-details-page">
      <button type="button" className="task-details-back" onClick={handleBack}>
        <FiArrowLeft />
        Back to Dashboard
      </button>

      {fetchStatus === FETCH_STATUS.FAILURE ? (
        <FetchState status={FETCH_STATUS.FAILURE} error={error} />
      ) : (
        <section className="task-details-card">
          <div className="task-details-head">
            <h1>{task?.title}</h1>
            <span className={`task-details-priority priority-${task?.priority}`}>{task?.priority}</span>
          </div>

          <p className="task-details-description">{task?.description}</p>

          <div className="task-details-meta">
            <p>
              <FiUser />
              Assigned To: {task?.assignedTo?.name} ({task?.assignedTo?.email})
            </p>
            <p>
              <FiUser />
              Created By: {task?.createdBy?.name} ({task?.createdBy?.email})
            </p>
            <p>
              <FiCalendar />
              Deadline: {toReadableDate(task?.deadline)}
            </p>
          </div>

          <div className="task-details-status">
            <label htmlFor="task-status">
              <FiCheckSquare />
              Update Status
            </label>
            <select
              id="task-status"
              value={task?.status || "PENDING"}
              onChange={(event) => handleStatusChange(event.target.value)}
              disabled={isUpdating}
            >
              <option value="PENDING">Pending</option>
              <option value="IN_PROGRESS">In Progress</option>
              <option value="COMPLETED">Completed</option>
              <option value="EXPIRED" disabled>
                Expired
              </option>
            </select>
            {isUpdating ? (
              <span className="btn-with-loader task-details-updating">
                <span className="clip-loader" aria-hidden="true" />
                Updating...
              </span>
            ) : null}
          </div>
        </section>
      )}
    </main>
  );
}

export default TaskDetails;
