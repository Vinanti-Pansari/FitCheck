import React from "react";
import "./Progress.css";

// Short note under each criterion bar, based on its score
const criterionNote = (score) => {
  if (typeof score !== "number") return "";
  if (score >= 85) return "Excellent combinations";
  if (score >= 75) return "Good proportions";
  if (score >= 60) return "Room to coordinate";
  return "Try more coordinated pieces";
};

// Labelled score bar with a short note; shows an empty bar and a dash while loading
function Progress({ label, score }) {
  const percent = typeof score === "number" ? Math.min(Math.max(score, 0), 100) : 0;
  const valueText = typeof score === "number" ? `${Math.round(score)}%` : "—";

  return (
    <div className="progress-item">
      <div className="progress-head">
        <span>{label}</span>
        <span>{valueText}</span>
      </div>
      <div className="progress-track">
        <div style={{ width: `${percent}%` }}></div>
      </div>
      <small>{criterionNote(score)}</small>
    </div>
  );
}

export default Progress;
