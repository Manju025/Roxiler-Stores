import { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { changePassword } from "../../services/api";
import "./ChangePassword.css";

const initialFormState = {
  currentPassword: "",
  newPassword: "",
  confirmPassword: "",
};

// eslint-disable-next-line no-useless-escape
const passwordRegex = /^(?=.*[A-Z])(?=.*[^A-Za-z0-9\s]).{8,16}$/;

const roleLabels = {
  user: "User",
  admin: "Admin",
  store_owner: "Store Owner",
};

const roleRoutes = {
  user: "/",
  admin: "/admin",
  store_owner: "/store-owner",
};

const ChangePassword = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, updateUser } = useAuth();
  const [formValues, setFormValues] = useState(initialFormState);
  const [errors, setErrors] = useState({});
  const [submitError, setSubmitError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const fromPath = location.state?.from || roleRoutes[user.role] || "/";
  const roleLabel = roleLabels[user.role] || "User";

  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormValues((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const validateForm = () => {
    const validationErrors = {};

    if (!formValues.currentPassword) {
      validationErrors.currentPassword = "Current password is required";
    }

    if (!formValues.newPassword) {
      validationErrors.newPassword = "New password is required";
    } else if (!passwordRegex.test(formValues.newPassword)) {
      validationErrors.newPassword =
        "New password must be 8-16 characters with one uppercase letter and one special character";
    }

    if (!formValues.confirmPassword) {
      validationErrors.confirmPassword = "Please confirm your new password";
    } else if (formValues.confirmPassword !== formValues.newPassword) {
      validationErrors.confirmPassword = "Passwords do not match";
    }

    if (formValues.currentPassword === formValues.newPassword) {
      validationErrors.newPassword =
        "New password must be different from current password";
    }

    setErrors(validationErrors);
    return Object.keys(validationErrors).length === 0;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!validateForm()) {
      return;
    }

    try {
      setIsSubmitting(true);
      setSubmitError("");
      setSuccessMessage("");

      const response = await changePassword(
        {
          currentPassword: formValues.currentPassword,
          newPassword: formValues.newPassword,
        },
        user
      );

      updateUser(response.user);
      setFormValues(initialFormState);
      setErrors({});
      setSuccessMessage(response.message);
    } catch (error) {
      setSubmitError(error.message || "Unable to update password.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="change-password-page">
      <div className="change-password-card">
        <div className="change-password-header">
          <p className="change-password-role">{roleLabel} Account</p>
          <h2>Change Password</h2>
          <p className="change-password-copy">
            Update your password to keep your account secure.
          </p>
        </div>

        <form className="change-password-form" onSubmit={handleSubmit}>
          <div className="change-password-field">
            <label htmlFor="currentPassword">Current Password</label>
            <input
              id="currentPassword"
              name="currentPassword"
              type="password"
              value={formValues.currentPassword}
              onChange={handleChange}
              placeholder="Enter current password"
              className={errors.currentPassword ? "field-error" : ""}
            />
            {errors.currentPassword ? (
              <span className="field-error-message">
                {errors.currentPassword}
              </span>
            ) : null}
          </div>

          <div className="change-password-field">
            <label htmlFor="newPassword">New Password</label>
            <input
              id="newPassword"
              name="newPassword"
              type="password"
              value={formValues.newPassword}
              onChange={handleChange}
              placeholder="Enter new password"
              className={errors.newPassword ? "field-error" : ""}
            />
            <p className="change-password-hint">
              8-16 characters, including one uppercase letter and one special
              character.
            </p>
            {errors.newPassword ? (
              <span className="field-error-message">{errors.newPassword}</span>
            ) : null}
          </div>

          <div className="change-password-field">
            <label htmlFor="confirmPassword">Confirm New Password</label>
            <input
              id="confirmPassword"
              name="confirmPassword"
              type="password"
              value={formValues.confirmPassword}
              onChange={handleChange}
              placeholder="Confirm new password"
              className={errors.confirmPassword ? "field-error" : ""}
            />
            {errors.confirmPassword ? (
              <span className="field-error-message">
                {errors.confirmPassword}
              </span>
            ) : null}
          </div>

          {submitError ? (
            <span className="field-error-message">{submitError}</span>
          ) : null}
          {successMessage ? (
            <span className="change-password-success">{successMessage}</span>
          ) : null}

          <div className="change-password-actions">
            <button
              type="submit"
              className="change-password-submit"
              disabled={isSubmitting}
            >
              {isSubmitting ? "Updating..." : "Update Password"}
            </button>
            <button
              type="button"
              className="change-password-cancel"
              onClick={() => navigate(fromPath)}
            >
              Back
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ChangePassword;
