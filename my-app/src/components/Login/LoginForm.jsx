import { FiLock, FiMail, FiUser } from "react-icons/fi";
import "./LoginForm.css";

function LoginForm({ formData, isRegisterMode, isSubmitting, onChange, onSubmit }) {
  return (
    <form className="login-form" onSubmit={onSubmit}>
      {isRegisterMode ? (
        <>
          <label className="form-label">
            <span>Name</span>
            <div className="input-wrap">
              <FiUser />
              <input
                type="text"
                value={formData.name}
                onChange={(event) => onChange("name", event.target.value)}
                placeholder="Enter full name"
                required
              />
            </div>
          </label>

          <label className="form-label">
            <span>Role</span>
            <select
              value={formData.role}
              onChange={(event) => onChange("role", event.target.value)}
              required
            >
              <option value="EMPLOYEE">Employee</option>
              <option value="ADMIN">Admin</option>
            </select>
          </label>
        </>
      ) : null}

      <label className="form-label">
        <span>Email</span>
        <div className="input-wrap">
          <FiMail />
          <input
            type="email"
            value={formData.email}
            onChange={(event) => onChange("email", event.target.value)}
            placeholder="Enter your email"
            required
          />
        </div>
      </label>

      <label className="form-label">
        <span>Password</span>
        <div className="input-wrap">
          <FiLock />
          <input
            type="password"
            value={formData.password}
            onChange={(event) => onChange("password", event.target.value)}
            placeholder="Enter your password"
            required
          />
        </div>
      </label>

      <button className="submit-btn" type="submit" disabled={isSubmitting}>
        <span className="btn-with-loader">
          {isSubmitting ? <span className="clip-loader" aria-hidden="true" /> : null}
          {isSubmitting ? "Please wait..." : isRegisterMode ? "Create Account" : "Login"}
        </span>
      </button>
    </form>
  );
}

export default LoginForm;
