import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { modelOne as signinPhoto } from "../../assets";
import { useAccountAuth } from "../../hooks/useAccountAuth";
import PasswordInput from "../../components/PasswordInput/PasswordInput";
import "./SignIn.css";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Returns an object of error messages, keyed by field name. Empty means valid.
const validateSignin = (values) => {
  const errors = {};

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

  return errors;
};

const SignIn = () => {
  const [signinData, setSigninData] = useState({
    email: "",
    password: "",
  });
  const [errors, setErrors] = useState({});
  const navigate = useNavigate();
  const { submitting, authError, signIn } = useAccountAuth();

  // Buttons stay disabled until every field has a valid value
  const isFormComplete = Object.keys(validateSignin(signinData)).length === 0;

  const handleSigninChange = (event) => {
    const { name, value } = event.target;

    setSigninData((previousData) => ({
      ...previousData,
      [name]: value,
    }));

    // Clear the message for this field while the user is typing
    setErrors((previousErrors) => ({ ...previousErrors, [name]: "" }));
  };

  // Show the message for a field once the user leaves it
  const handleSigninBlur = (event) => {
    const { name } = event.target;
    const foundErrors = validateSignin(signinData);

    setErrors((previousErrors) => ({ ...previousErrors, [name]: foundErrors[name] || "" }));
  };

  const handleSigninSubmit = async (event) => {
    event.preventDefault();

    const foundErrors = validateSignin(signinData);
    setErrors(foundErrors);

    if (Object.keys(foundErrors).length > 0) return;

    const signedIn = await signIn({
      email: signinData.email.trim(),
      password: signinData.password,
    });
    if (signedIn) navigate("/home");
  };

  return (
    <main className="signin-page">
      <div className="signin-card">
        {/* Sign-in form */}
        <section className="signin-form-section">
          <div className="signin-content">
            <p className="signin-eyebrow">WELCOME BACK</p>

            <h1>
              Sign In
            </h1>

            <p className="signin-description">
              Pick up where you left off with your style.
            </p>

            <form onSubmit={handleSigninSubmit} noValidate>
              <div className="form-group">
                <label htmlFor="signin-email">Email address</label>
                <input
                  id="signin-email"
                  type="email"
                  name="email"
                  value={signinData.email}
                  onChange={handleSigninChange}
                  onBlur={handleSigninBlur}
                  placeholder="you@example.com"
                  className={errors.email ? "is-invalid" : ""}
                  aria-invalid={Boolean(errors.email)}
                  required
                />
                {errors.email && <p className="field-error">{errors.email}</p>}
              </div>

              <div className="form-group">
                <label htmlFor="signin-password">Password</label>
                <PasswordInput
                  id="signin-password"
                  name="password"
                  value={signinData.password}
                  onChange={handleSigninChange}
                  onBlur={handleSigninBlur}
                  placeholder="Enter your password"
                  className={errors.password ? "is-invalid" : ""}
                  aria-invalid={Boolean(errors.password)}
                  required
                />
                {errors.password && <p className="field-error">{errors.password}</p>}
              </div>

              <button
                type="submit"
                className="primary-button"
                disabled={!isFormComplete || submitting}
              >
                {submitting ? "Signing in…" : "Sign In"}
              </button>

              {authError && <p className="field-error">{authError}</p>}
            </form>

            <p className="signin-switch">
              New to FitCheck? <Link to="/signup">Create an account</Link>
            </p>
          </div>
        </section>

        {/* Photo, same as the sign-up page */}
        <section className="signin-image-section">
          <img
            src={signinPhoto}
            alt="Fashion style"
            className="signin-image"
          />

          <div className="signin-image-overlay">
            <h2>Same you.</h2>
            <p>Just more intentional.</p>
          </div>
        </section>
      </div>
    </main>
  );
};

export default SignIn;
