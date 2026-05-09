import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import TextField from "@mui/material/TextField";
import PasswordField from "../Signup/PasswordField";
import { getDefaultRouteForRole } from "../ProtectedRoute";
import { useAuth } from "../../context/AuthContext";
import "./Login.css";

const Login = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { login } = useAuth();
  const [formValues, setFormValues] = useState({
    email: "",
    password: "",
  });
  const [errorMessage, setErrorMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormValues((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    try {
      setIsSubmitting(true);
      setErrorMessage("");

      const user = await login(formValues);
      navigate(getDefaultRouteForRole(user.role), { replace: true });
    } catch (error) {
      setErrorMessage(error.message || "Unable to log in.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="signup-container">
      <h2>Login</h2>
      <form className="signup-form" onSubmit={handleSubmit}>
        <TextField
          fullWidth
          label="Email"
          name="email"
          type="email"
          value={formValues.email}
          onChange={handleChange}
        />
        <PasswordField
          label="Password"
          name="password"
          value={formValues.password}
          onChange={handleChange}
        />
        <button type="submit" disabled={isSubmitting}>
          {isSubmitting ? "Signing In..." : "Login"}
        </button>
        {location.state?.message ? (
          <p className="success-message">{location.state.message}</p>
        ) : null}
        {errorMessage ? <p className="error">{errorMessage}</p> : null}
      </form>
      <div className="login-link">
        Don&apos;t have an account? <Link to="/signup">Sign up here</Link>.
      </div>
    </div>
  );
};

export default Login;
