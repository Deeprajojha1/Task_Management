import { useState } from "react";
import { useDispatch } from "react-redux";
import { FiShield } from "react-icons/fi";
import LoginForm from "./LoginForm";
import { authService } from "../../services/authService";
import { setCredentials } from "../../../redux/slices/authSlice";
import { useToast } from "../../hooks/useToast";
import "./Login.css";

const DEFAULT_FORM = {
  name: "",
  email: "",
  password: "",
  role: "EMPLOYEE",
};

function Login() {
  const dispatch = useDispatch();
  const { showError, showSuccess } = useToast();
  const [mode, setMode] = useState("login");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formData, setFormData] = useState(DEFAULT_FORM);

  const isRegisterMode = mode === "register";

  const handleChange = (field, value) => {
    setFormData((prevData) => ({
      ...prevData,
      [field]: value,
    }));
  };

  const resetForm = () => {
    setFormData(DEFAULT_FORM);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setIsSubmitting(true);

    try {
      const response = isRegisterMode
        ? await authService.register(formData)
        : await authService.login({
            email: formData.email,
            password: formData.password,
          });

      dispatch(setCredentials(response.user));
      showSuccess(response.message || "Welcome back");
      resetForm();
    } catch (error) {
      showError(error.message || "Authentication failed");
    } finally {
      setIsSubmitting(false);
    }
  };

  const switchMode = (nextMode) => {
    setMode(nextMode);
    resetForm();
  };

  return (
    <section className="login-page">
      <div className="login-card">
        <div className="login-header">
          <span className="login-icon">
            <FiShield />
          </span>
          <div>
            <h1>Task Tracker</h1>
            <p>Sign in to continue with your work dashboard</p>
          </div>
        </div>

        <div className="login-tabs">
          <button
            type="button"
            className={mode === "login" ? "tab-btn active-tab" : "tab-btn"}
            onClick={() => switchMode("login")}
          >
            Login
          </button>
          <button
            type="button"
            className={mode === "register" ? "tab-btn active-tab" : "tab-btn"}
            onClick={() => switchMode("register")}
          >
            Register
          </button>
        </div>

        <LoginForm
          formData={formData}
          isRegisterMode={isRegisterMode}
          isSubmitting={isSubmitting}
          onChange={handleChange}
          onSubmit={handleSubmit}
        />
      </div>
    </section>
  );
}

export default Login;
