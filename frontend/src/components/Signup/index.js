import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import TextField from "@mui/material/TextField";
import PasswordField from "./PasswordField";
import { signupUser } from "../../services/api";
import "./Signup.css";

const initialFormState = {
  name: "",
  email: "",
  address: "",
  password: "",
};

const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const passwordRegex = /^(?=.*[A-Z])(?=.*[^A-Za-z0-9\s]).{8,16}$/;

const Signup = () => {
  const navigate = useNavigate();
  const [formValues, setFormValues] = useState(initialFormState);
  const [errors, setErrors] = useState({});
  const [submitError, setSubmitError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormValues((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const validateForm = () => {
    const nextErrors = {};

    if (formValues.name.trim().length < 2 || formValues.name.trim().length > 60) {
      nextErrors.name = "Name must be between 2 and 60 characters.";
    }

    if (!emailRegex.test(formValues.email.trim())) {
      nextErrors.email = "Please enter a valid email address.";
    }

    if (formValues.address.trim().length > 400) {
      nextErrors.address = "Address must be 400 characters or fewer.";
    }

    if (!passwordRegex.test(formValues.password)) {
      nextErrors.password =
        "Password must be 8-16 characters with one uppercase letter and one special character.";
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!validateForm()) {
      return;
    }

    try {
      setIsSubmitting(true);
      setSubmitError("");

      await signupUser({
        ...formValues,
        role: "user",
      });

      navigate("/login", {
        replace: true,
        state: {
          message: "Account created successfully. Please log in.",
        },
      });
    } catch (error) {
      setSubmitError(error.message || "Unable to create your account.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="signup-container">
      <h2>Sign Up</h2>
      <form className="signup-form" onSubmit={handleSubmit}>
        <TextField
          fullWidth
          label="Full Name"
          name="name"
          value={formValues.name}
          onChange={handleChange}
          error={Boolean(errors.name)}
          helperText={errors.name}
        />
        <TextField
          fullWidth
          label="Email"
          name="email"
          type="email"
          value={formValues.email}
          onChange={handleChange}
          error={Boolean(errors.email)}
          helperText={errors.email}
        />
        <TextField
          fullWidth
          multiline
          minRows={3}
          label="Address"
          name="address"
          value={formValues.address}
          onChange={handleChange}
          error={Boolean(errors.address)}
          helperText={errors.address}
        />
        <PasswordField
          label="Password"
          name="password"
          value={formValues.password}
          onChange={handleChange}
          error={Boolean(errors.password)}
          helperText={errors.password}
          autoComplete="new-password"
        />

        <button type="submit" disabled={isSubmitting}>
          {isSubmitting ? "Creating Account..." : "Sign Up"}
        </button>
        {submitError ? <p className="error">{submitError}</p> : null}
      </form>
      <div className="login-link">
        Already have an account? <Link to="/login">Login here</Link>.
      </div>
    </div>
  );
};

export default Signup;
