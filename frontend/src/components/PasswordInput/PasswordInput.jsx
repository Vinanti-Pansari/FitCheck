import { useState } from "react";
import { FiEye, FiEyeOff } from "react-icons/fi";
import "./PasswordInput.css";

// A password field with an eye button that shows or hides the typed password.
// All other props (id, name, value, onChange, onBlur, className...) go to the input.
const PasswordInput = ({ className = "", ...inputProps }) => {
  const [isVisible, setIsVisible] = useState(false);

  return (
    <div className="password-input-wrap">
      <input
        {...inputProps}
        type={isVisible ? "text" : "password"}
        className={className}
      />
      <button
        type="button"
        className="password-toggle"
        onClick={() => setIsVisible((previous) => !previous)}
        aria-label={isVisible ? "Hide password" : "Show password"}
        aria-pressed={isVisible}
      >
        {isVisible ? <FiEyeOff size={18} /> : <FiEye size={18} />}
      </button>
    </div>
  );
};

export default PasswordInput;
