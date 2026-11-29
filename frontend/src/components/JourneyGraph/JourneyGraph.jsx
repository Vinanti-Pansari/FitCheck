import React from "react";
import "./JourneyGraph.css";

// Style Journey graph: one x tick per week in the selected range; the line draws once points arrive
function JourneyGraph({ weeks, points }) {
  const width = 430;
  const height = 170;
  const padX = 30;
  const top = 20;
  const bottom = 140;
  const xFor = (index) => (weeks <= 1 ? width / 2 : padX + (index * (width - 2 * padX)) / (weeks - 1));
  const yFor = (score) => bottom - (Math.min(Math.max(score, 0), 100) / 100) * (bottom - top);
  // A week without a score (null) leaves a gap instead of a point
  const coords = points
    .slice(0, weeks)
    .map((point, index) =>
      typeof point.score === "number" ? { x: xFor(index), y: yFor(point.score) } : null
    )
    .filter(Boolean);

  return (
    <svg className="journey-chart" viewBox={`0 0 ${width} ${height}`} role="img" aria-label={`Style score over ${weeks} weeks`}>
      {[top, (top + bottom) / 2, bottom].map((y) => (
        <line key={y} x1={padX} x2={width - padX} y1={y} y2={y} />
      ))}

      {coords.length > 1 && <polyline points={coords.map((c) => `${c.x},${c.y}`).join(" ")} />}
      {coords.map((c, index) => (
        <circle key={index} cx={c.x} cy={c.y} r="3" />
      ))}

      {Array.from({ length: weeks }, (_, index) => (
        <text key={index} x={xFor(index)} y={height - 4} textAnchor="middle">
          {points[index]?.label || `W${index + 1}`}
        </text>
      ))}
    </svg>
  );
}

export default JourneyGraph;
