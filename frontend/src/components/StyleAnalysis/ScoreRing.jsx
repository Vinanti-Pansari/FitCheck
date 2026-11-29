// Circular score (0–100) with the number in the centre.
// Drawn as an SVG ring so the progress is exact and always centred.
const RADIUS = 52;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

const ScoreRing = ({ score = 0, size = "large", caption = "out of 100" }) => {
  const safeScore = Math.min(100, Math.max(0, Number(score) || 0));
  const progressOffset = CIRCUMFERENCE * (1 - safeScore / 100);

  return (
    <div className={`sa-score-ring sa-score-ring--${size}`} role="img" aria-label={`Score ${safeScore} out of 100`}>
      <svg viewBox="0 0 120 120" aria-hidden="true">
        <circle className="sa-score-ring__track" cx="60" cy="60" r={RADIUS} />
        <circle
          className="sa-score-ring__progress"
          cx="60"
          cy="60"
          r={RADIUS}
          strokeDasharray={CIRCUMFERENCE}
          strokeDashoffset={progressOffset}
        />
      </svg>

      <div className="sa-score-ring__inner">
        <strong>{safeScore}</strong>
        <span>{caption}</span>
      </div>
    </div>
  );
};

export default ScoreRing;
