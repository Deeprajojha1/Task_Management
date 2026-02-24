import { useState } from "react";
import AssignUser from "../Users/AssignUser";
import "./EditTaskModal.css";

const toInputDateTime = (value) => {
  if (!value) {
    return "";
  }

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return "";
  }

  const timezoneOffset = date.getTimezoneOffset() * 60000;
  return new Date(date.getTime() - timezoneOffset).toISOString().slice(0, 16);
};
const MIN_DEADLINE = new Date(Date.now() + 60 * 1000).toISOString().slice(0, 16);

function EditTaskModal({ isOpen, task, users, onClose, onSave }) {
  const [isSaving, setIsSaving] = useState(false);
  const [formData, setFormData] = useState(() => ({
    title: task?.title || "",
    description: task?.description || "",
    priority: task?.priority || "MEDIUM",
    deadline: toInputDateTime(task?.deadline),
    status: task?.status || "PENDING",
    assignedTo: task?.assignedTo?._id || task?.assignedTo || "",
  }));

  if (!isOpen || !task) {
    return null;
  }

  const handleChange = (field, value) => {
    setFormData((prevData) => ({
      ...prevData,
      [field]: value,
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setIsSaving(true);

    const success = await onSave(task._id || task.id, {
      ...formData,
      title: formData.title.trim(),
      description: formData.description.trim(),
      deadline: formData.deadline ? new Date(formData.deadline).toISOString() : "",
    });

    setIsSaving(false);

    if (success) {
      onClose();
    }
  };

  return (
    <div className="edit-modal-overlay" onClick={onClose}>
      <section className="edit-modal-card" onClick={(event) => event.stopPropagation()}>
        <header className="edit-modal-header">
          <h3>Edit Task</h3>
          <button type="button" className="edit-modal-close" onClick={onClose} disabled={isSaving}>
            Close
          </button>
        </header>

        <form className="edit-modal-form" onSubmit={handleSubmit}>
          <label>
            <span>Task Title</span>
            <input
              type="text"
              value={formData.title}
              onChange={(event) => handleChange("title", event.target.value)}
              required
            />
          </label>

          <label>
            <span>Description</span>
            <textarea
              rows={3}
              value={formData.description}
              onChange={(event) => handleChange("description", event.target.value)}
              required
            />
          </label>

          <div className="edit-modal-row">
            <label>
              <span>Priority</span>
              <select
                value={formData.priority}
                onChange={(event) => handleChange("priority", event.target.value)}
                required
              >
                <option value="LOW">Low</option>
                <option value="MEDIUM">Medium</option>
                <option value="HIGH">High</option>
              </select>
            </label>

            <label>
              <span>Status</span>
              <select
                value={formData.status}
                onChange={(event) => handleChange("status", event.target.value)}
                required
              >
                <option value="PENDING">Pending</option>
                <option value="IN_PROGRESS">In Progress</option>
                <option value="COMPLETED">Completed</option>
                <option value="EXPIRED" disabled>
                  Expired
                </option>
              </select>
            </label>
          </div>

          <label>
            <span>Deadline</span>
            <input
              type="datetime-local"
              value={formData.deadline}
              min={MIN_DEADLINE}
              onChange={(event) => handleChange("deadline", event.target.value)}
              required
            />
          </label>

          <AssignUser
            users={users}
            value={formData.assignedTo}
            onChange={(value) => handleChange("assignedTo", value)}
            disabled={!users.length}
          />

          <div className="edit-modal-actions">
            <button type="button" className="btn-cancel" onClick={onClose} disabled={isSaving}>
              Cancel
            </button>
            <button type="submit" className="btn-save" disabled={isSaving || !users.length}>
              <span className="btn-with-loader">
                {isSaving ? <span className="clip-loader" aria-hidden="true" /> : null}
                {isSaving ? "Saving..." : "Save Changes"}
              </span>
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}

export default EditTaskModal;
