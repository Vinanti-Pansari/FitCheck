import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { modelOne as signupPhoto } from "../../assets";
import { useAccountAuth } from "../../hooks/useAccountAuth";
import PasswordInput from "../../components/PasswordInput/PasswordInput";
import "./SignUp.css";

const styles = ["Casual", "Streetwear", "Formal", "Vintage", "Minimalist"];
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Password rules shown as a live checklist under the password field
const PASSWORD_RULES = [
  { label: "At least 8 characters", test: (value) => value.length >= 8 },
  { label: "One uppercase letter", test: (value) => /[A-Z]/.test(value) },
  { label: "One number", test: (value) => /\d/.test(value) },
  { label: "One special symbol (e.g. !@#$%)", test: (value) => /[^A-Za-z0-9\s]/.test(value) },
];

// Returns an object of error messages, keyed by field name. Empty means valid.
const validateSignup = (values) => {
  const errors = {};

  if (!values.fullName.trim()) {
    errors.fullName = "Full name is required.";
  } else if (values.fullName.trim().length < 2) {
    errors.fullName = "Full name must be at least 2 characters.";
  }

  if (!values.email.trim()) {
    errors.email = "Email is required.";
  } else if (!EMAIL_PATTERN.test(values.email.trim())) {
    errors.email = "Enter a valid email address.";
  }

  if (!values.password) {
    errors.password = "Password is required.";
  } else if (values.password.length < 8) {
    errors.password = "Password must be at least 8 characters.";
  } else if (!/[A-Z]/.test(values.password)) {
    errors.password = "Password must include at least one uppercase letter.";
  } else if (!/\d/.test(values.password)) {
    errors.password = "Password must include at least one number.";
  } else if (!/[^A-Za-z0-9\s]/.test(values.password)) {
    errors.password = "Password must include at least one special symbol, such as !@#$%.";
  }

  if (!values.confirmPassword) {
    errors.confirmPassword = "Please confirm your password.";
  } else if (values.confirmPassword !== values.password) {
    errors.confirmPassword = "Passwords do not match.";
  }

  return errors;
};

const SignUp = () => {
  const [selectedStyle, setSelectedStyle] = useState("Minimalist");
  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    password: "",
    confirmPassword: "",
  });
  const [errors, setErrors] = useState({});
  const navigate = useNavigate();
  const { submitting, authError, signUp } = useAccountAuth();

  // Buttons stay disabled until every field has a valid value
  const isFormComplete = Object.keys(validateSignup(formData)).length === 0;

  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData((previousData) => ({
      ...previousData,
      [name]: value,
    }));

    // Clear the message for this field while the user is typing
    setErrors((previousErrors) => ({ ...previousErrors, [name]: "" }));
  };

  // Show the message for a field once the user leaves it
  const handleBlur = (event) => {
    const { name } = event.target;
    const foundErrors = validateSignup(formData);

    setErrors((previousErrors) => ({ ...previousErrors, [name]: foundErrors[name] || "" }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    const foundErrors = validateSignup(formData);
    setErrors(foundErrors);

    if (Object.keys(foundErrors).length > 0) return;

    const createdAndSignedIn = await signUp({
      fullName: formData.fullName.trim(),
      email: formData.email.trim(),
      password: formData.password,
      styleInterests: [selectedStyle],
    });
    if (createdAndSignedIn) navigate("/home");
  };

  return (
    <div className="signup-page">
      <div className="signup-card">
        <div className="signup-form-section">
          <div className="signup-content">
            <p className="signup-eyebrow">YOUR NEXT CHAPTER</p>

            <h1>
              Create Your
              <br />
              Account.
            </h1>

            <p className="signup-description">
              Make room for a style that feels like you.
            </p>

            <form onSubmit={handleSubmit} noValidate>
              <div className="mb-3">
                <label htmlFor="fullName" className="form-label">
                  Full name
                </label>

                <input
                  type="text"
                  id="fullName"
                  name="fullName"
                  className={`form-control ${errors.fullName ? "is-invalid" : ""}`}
                  placeholder="Your name"
                  value={formData.fullName}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  aria-invalid={Boolean(errors.fullName)}
                  required
                />
                {errors.fullName && <p className="field-error">{errors.fullName}</p>}
              </div>

              <div className="mb-3">
                <label htmlFor="email" className="form-label">
                  Email address
                </label>

                <input
                  type="email"
                  id="email"
                  name="email"
                  className={`form-control ${errors.email ? "is-invalid" : ""}`}
                  placeholder="you@example.com"
                  value={formData.email}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  aria-invalid={Boolean(errors.email)}
                  required
                />
                {errors.email && <p className="field-error">{errors.email}</p>}
              </div>

              <div className="mb-3">
                <label htmlFor="password" className="form-label">
                  Password
                </label>

                <PasswordInput
                  id="password"
                  name="password"
                  className={`form-control ${errors.password ? "is-invalid" : ""}`}
                  placeholder="Enter a password"
                  value={formData.password}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  aria-invalid={Boolean(errors.password)}
                  required
                />
                {errors.password && <p className="field-error">{errors.password}</p>}

                <ul className="password-rules">
                  {PASSWORD_RULES.map((rule) => {
                    const met = rule.test(formData.password);

                    return (
                      <li key={rule.label} className={met ? "rule-met" : ""}>
                        <span className="rule-icon">{met ? "✓" : "•"}</span>
                        {rule.label}
                      </li>
                    );
                  })}
                </ul>
              </div>

              <div className="mb-3">
                <label htmlFor="confirmPassword" className="form-label">
                  Confirm password
                </label>

                <PasswordInput
                  id="confirmPassword"
                  name="confirmPassword"
                  className={`form-control ${errors.confirmPassword ? "is-invalid" : ""}`}
                  placeholder="Re-enter your password"
                  value={formData.confirmPassword}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  aria-invalid={Boolean(errors.confirmPassword)}
                  required
                />
                {errors.confirmPassword && (
                  <p className="field-error">{errors.confirmPassword}</p>
                )}
              </div>

              <label className="form-label style-label">
                Your style interests
              </label>

              <div className="style-options">
                {styles.map((style) => (
                  <button
                    type="button"
                    key={style}
                    className={`style-button ${
                      selectedStyle === style ? "active" : ""
                    }`}
                    onClick={() => setSelectedStyle(style)}
                  >
                    {style}
                  </button>
                ))}
              </div>

              <button
                type="submit"
                className="btn continue-button"
                disabled={!isFormComplete || submitting}
              >
                {submitting ? "Creating account…" : "Submit"}
              </button>

              {authError && <p className="field-error">{authError}</p>}
            </form>

            <p className="signup-switch">
              Already have an account? <Link to="/signin">Sign in</Link>
            </p>
          </div>
        </div>

        <div className="signup-image-section">
          <img
            src={signupPhoto}
            alt="Fashion style"
            className="signup-image"
          />

          <div className="image-overlay">
            <h2>Same you.</h2>
            <p>Just more intentional.</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SignUp;
