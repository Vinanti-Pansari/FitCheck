import React from "react";
import "./ScoreRing.css";

// Circular score gauge; the filled arc follows the score
function ScoreRing({ score }) {
  const radius = 70;
  const circumference = 2 * Math.PI * radius;
  const percent = typeof score === "number" ? Math.min(Math.max(score, 0), 100) : 0;

  return (
    <svg className="hd-ring" viewBox="0 0 160 160" aria-hidden="true">
      <circle className="ring-track" cx="80" cy="80" r={radius} />
      {/* No arc until a score has loaded, so an empty ring shows no stray dot */}
      {typeof score === "number" && (
        <circle
          className="ring-fill"
          cx="80"
          cy="80"
          r={radius}
          strokeDasharray={`${(circumference * percent) / 100} ${circumference}`}
          transform="rotate(-90 80 80)"
        />
      )}
    </svg>
  );
}

export default ScoreRing;
