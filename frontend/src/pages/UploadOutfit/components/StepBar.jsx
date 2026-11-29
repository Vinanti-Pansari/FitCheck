import React from "react";

// Steps shown across the top of the upload flow
const STEPS = ["Photo", "Voice note", "Details"];

const StepBar = ({ currentStep }) => (
  <nav className="step-bar" aria-label="Upload steps">
    {STEPS.map((label, index) => {
      const number = index + 1;
      const state = currentStep === number ? "active" : currentStep > number ? "done" : "";

      return (
        <div
          key={label}
          className={`step-item ${state}`}
          aria-current={currentStep === number ? "step" : undefined}
        >
          <span className="step-number">{currentStep > number ? "✓" : number}</span>
          <span className="step-label">{label}</span>
        </div>
      );
    })}
  </nav>
);

export default StepBar;
