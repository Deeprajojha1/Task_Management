import { useState } from "react";
import { FiCalendar, FiFileText, FiFlag } from "react-icons/fi";
import AssignUser from "../Users/AssignUser";
import "./CreateTask.css";

const INITIAL_TASK_FORM = {
  title: "",
  description: "",
  priority: "MEDIUM",
  deadline: "",
  assignedTo: "",
};
const MIN_DEADLINE = new Date(Date.now() + 60 * 1000).toISOString().slice(0, 16);

function CreateTask({ users, isSubmitting, onCreateTask }) {
  const [formData, setFormData] = useState(INITIAL_TASK_FORM);
  const resolvedAssignedTo = formData.assignedTo || users[0]?._id || users[0]?.id || "";

  const handleChange = (field, value) => {
    setFormData((prevData) => ({
      ...prevData,
      [field]: value,
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    const success = await onCreateTask({
      ...formData,
      title: formData.title.trim(),
      description: formData.description.trim(),
      deadline: formData.deadline ? new Date(formData.deadline).toISOString() : "",
      assignedTo: resolvedAssignedTo,
    });

    if (success) {
      setFormData(INITIAL_TASK_FORM);
    }
  };

  return (
    <section className="create-task-box">
      <h3>Create New Task</h3>
      <p>Fill details and assign a user.</p>

      <form className="create-task-form" onSubmit={handleSubmit}>
        <label>
          <span className="task-label">
            <FiFileText />
            Task Title
          </span>
          <input
            type="text"
            value={formData.title}
            onChange={(event) => handleChange("title", event.target.value)}
            placeholder="Enter task title"
            required
          />
        </label>

        <label>
          <span className="task-label">
            <FiFileText />
            Description
          </span>
          <textarea
            rows={3}
            value={formData.description}
            onChange={(event) => handleChange("description", event.target.value)}
            placeholder="Enter task description"
            required
          />
        </label>

        <label>
          <span className="task-label">
            <FiFlag />
            Priority
          </span>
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
          <span className="task-label">
            <FiCalendar />
            Deadline
          </span>
          <input
            type="datetime-local"
            value={formData.deadline}
            onChange={(event) => handleChange("deadline", event.target.value)}
            min={MIN_DEADLINE}
            required
          />
        </label>

        <AssignUser
          users={users}
          value={resolvedAssignedTo}
          onChange={(value) => handleChange("assignedTo", value)}
          disabled={!users.length}
        />

        <button type="submit" disabled={isSubmitting || !users.length}>
          <span className="btn-with-loader">
            {isSubmitting ? <span className="clip-loader" aria-hidden="true" /> : null}
            {isSubmitting ? "Creating..." : users.length ? "Create Task" : "No Employee Available"}
          </span>
        </button>
      </form>
    </section>
  );
}

export default CreateTask;
