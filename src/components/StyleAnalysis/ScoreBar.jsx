// One labelled score bar, e.g. "Color harmony 90%"
const ScoreBar = ({ label, value = 0 }) => {
  const safeValue = Math.min(100, Math.max(0, Number(value) || 0));

  return (
    <div className="score-bar">
      <div className="score-bar__top">
        <span>{label}</span>
        <strong>{safeValue}%</strong>
      </div>

      <div
        className="score-bar__track"
        role="progressbar"
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={safeValue}
      >
        <div className="score-bar__fill" style={{ width: `${safeValue}%` }} />
      </div>
    </div>
  );
};

export default ScoreBar;
