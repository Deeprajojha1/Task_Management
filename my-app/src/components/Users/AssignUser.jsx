import { FiUsers } from "react-icons/fi";
import "./AssignUser.css";

function AssignUser({ users, value, onChange, disabled = false }) {
  return (
    <label className="assign-user-field">
      <span className="assign-user-label">
        <FiUsers />
        Assign To
      </span>

      <select
        value={value}
        onChange={(event) => onChange(event.target.value)}
        disabled={disabled}
        required
      >
        <option value="" disabled>
          Select Employee
        </option>
        {users.map((user) => (
          <option key={user._id || user.id} value={user._id || user.id}>
            {user.name} ({user.email})
          </option>
        ))}
      </select>
    </label>
  );
}

export default AssignUser;
