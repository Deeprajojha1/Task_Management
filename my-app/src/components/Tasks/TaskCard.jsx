import { useState } from "react";
import { FiClock, FiEdit2, FiTrash2, FiUser } from "react-icons/fi";
import { useNavigate } from "react-router-dom";
import EditTaskModal from "./EditTaskModal";
import "./TaskCard.css";

const STATUS_OPTIONS = [
  { value: "PENDING", label: "PENDING" },
  { value: "IN_PROGRESS", label: "IN_PROGRESS" },
  { value: "COMPLETED", label: "COMPLETED" },
  { value: "EXPIRED", label: "EXPIRED", disabled: true },
];

const toReadableDate = (value) => {
  if (!value) {
    return "N/A";
  }

  return new Date(value).toLocaleString();
};

function TaskCard({
  task,
  canDelete,
  canEdit,
  users,
  deletingTaskId,
  onStatusChange,
  onDeleteTask,
  onEditTask,
}) {
  const navigate = useNavigate();
  const taskId = task._id || task.id;
  const [isEditOpen, setIsEditOpen] = useState(false);
  const isDeleting = deletingTaskId === taskId;
  const openTaskDetails = () => {
    navigate(`/tasks/${taskId}`);
  };

  return (
    <>
      <article
        className="task-card task-card-clickable"
        role="button"
        tabIndex={0}
        onClick={openTaskDetails}
        onKeyDown={(event) => {
          if (event.key === "Enter" || event.key === " ") {
            event.preventDefault();
            openTaskDetails();
          }
        }}
      >
        <div className="task-card-top">
          <h3>{task.title}</h3>
          <span className={`tag-priority priority-${task.priority}`}>{task.priority}</span>
        </div>

        <p className="task-description">{task.description}</p>

        <div className="task-meta">
          <span>
            <FiUser />
            Assigned: {task.assignedTo?.name || "Unknown"}
          </span>
          <span>
            <FiClock />
            Deadline: {toReadableDate(task.deadline)}
          </span>
        </div>

        <div className="task-actions">
          <label className="status-block" onClick={(event) => event.stopPropagation()}>
            <span>Status</span>
            <select
              value={task.status}
              onClick={(event) => event.stopPropagation()}
              onChange={(event) => onStatusChange(taskId, event.target.value)}
            >
              {STATUS_OPTIONS.map((statusOption) => (
                <option
                  key={statusOption.value}
                  value={statusOption.value}
                  disabled={Boolean(statusOption.disabled)}
                >
                  {statusOption.label}
                </option>
              ))}
            </select>
          </label>

          <div className="task-card-buttons">
            {canEdit ? (
              <button
                type="button"
                className="edit-btn"
                onClick={(event) => {
                  event.stopPropagation();
                  setIsEditOpen(true);
                }}
              >
                <FiEdit2 />
                Edit
              </button>
            ) : null}
            {canDelete ? (
              <button
                type="button"
                className="delete-btn"
                onClick={(event) => {
                  event.stopPropagation();
                  onDeleteTask(taskId);
                }}
                disabled={isDeleting}
              >
                <span className="btn-with-loader">
                  {isDeleting ? <span className="clip-loader" aria-hidden="true" /> : <FiTrash2 />}
                  {isDeleting ? "Deleting..." : "Delete"}
                </span>
              </button>
            ) : null}
          </div>
        </div>
      </article>

      {isEditOpen ? (
        <EditTaskModal
          isOpen={isEditOpen}
          task={task}
          users={users || []}
          onClose={() => setIsEditOpen(false)}
          onSave={onEditTask}
        />
      ) : null}
    </>
  );
}

export default TaskCard;
