import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import Sidebar from "../../components/Sidebar";
import { ChartIcon, HeartIcon, UploadCloudIcon } from "../../assets/svgs";
import Loader from "../../components/Loader";
import { FIT_RANGES } from "../../data/fitRanges";
import { useFits } from "../../hooks/useFits";
import { useAverageAnalysis } from "../../hooks/useAverageAnalysis";
import { useAppState } from "../../redux/reduxHooks";
import "./Home.css";
import { trackEvent } from "../../services/analytics";

// Rounds a score for display, or shows a dash while it is not loaded yet
const formatScore = (value, suffix = "") =>
  typeof value === "number" ? `${Math.round(value)}${suffix}` : "—";

// Short note under each criterion bar, based on its score
const criterionNote = (score) => {
  if (typeof score !== "number") return "";
  if (score >= 85) return "Excellent combinations";
  if (score >= 75) return "Good proportions";
  if (score >= 60) return "Room to coordinate";
  return "Try more coordinated pieces";
};

// Greeting that follows the time of day
const greetingFor = (date = new Date()) => {
  const hour = date.getHours();
  if (hour < 12) return "Good morning";
  if (hour < 18) return "Good afternoon";
  return "Good evening";
};

const Home = () => {
  const navigate = useNavigate();
  const { user } = useAppState();
  const [range, setRange] = useState("6w");
  // First name only, e.g. "Sammy Butler" -> "Sammy"
  const firstName = user?.name?.split(" ")[0] || "";
  // Fits come from the API; the preview shows the top scores of the first page
  const { fits: allFits, loading, error: fitsError, loadMore } = useFits();
  // Dashboard averages from getAverageAnalysis
  const { summary, error: summaryError } = useAverageAnalysis();
  const criteria = summary?.averageStyleCriteriaScores;

  // Top four fits by score that fall inside the selected range
  const selectedRange = FIT_RANGES[range];
  // Style Journey points, one per week, from the progress API ({ score }). Empty until that API is connected.
  const journeyPoints = [];
  const topFits = allFits
    // Fits without a date (the API does not send one yet) are kept
    .filter((fit) => fit.weeksAgo === undefined || fit.weeksAgo < selectedRange.weeks)
    .sort((a, b) => Number(b.score) - Number(a.score))
    .slice(0, 4);

  return (
    <div className="home-page">
      <Sidebar />

      <main className="home-content">
        <section className="hd-hero">
          <div className="hd-hero-text">
            <h1>
              {greetingFor()}{firstName ? `, ${firstName}` : ""}!
            </h1>
            <p className="hd-hero-tagline">Your personal style journey starts here.</p>
            <p className="hd-hero-body">
              Discover your style, analyze your outfits, and find new ways to elevate your everyday looks.
            </p>

            <div className="hd-hero-actions">
              <button
                className="upload-outfit-btn"
                onClick={() => {
                  trackEvent("upload_outfit_clicked", { from: "home" });
                  navigate("/upload");
                }}
              >
                <UploadCloudIcon size={16} />
                Upload New Outfit
              </button>

              <button
                type="button"
                className="home-secondary-btn"
                onClick={() => {
                  trackEvent("see_fits_clicked", { from: "home_hero" });
                  navigate("/fits");
                }}
              >
                Explore My Fits
              </button>
            </div>
          </div>
        </section>

        <section className="stats-grid">
          <div className="stat-card">
            <span className="stat-icon"><UploadCloudIcon size={22} /></span>
            <div>
              <strong>{formatScore(summary?.uploadedOutfitsCount)}</strong>
              <span>Outfits uploaded</span>
            </div>
          </div>

          <div className="stat-card">
            <span className="stat-icon"><ChartIcon size={22} /></span>
            <div>
              <strong>{formatScore(summary?.averageOverallScore, "/100")}</strong>
              <span>Average style score</span>
            </div>
          </div>

          <div className="stat-card">
            <span className="stat-icon"><HeartIcon size={22} /></span>
            <div>
              <strong>{formatScore(summary?.savedInspirationsCount)}</strong>
              <span>Saved fits</span>
            </div>
          </div>
        </section>

        <section className="hd-grid">
          <div className="analysis-card">
            <div className="card-heading">
              <h2>Average Analysis</h2>
              <button className="view-analysis-btn" onClick={() => trackEvent("view_analysis_clicked")}>
                View analysis
              </button>
            </div>

            {summaryError && <p className="preview-empty">{summaryError}</p>}

            <div className="analysis-body">
              <div className="hd-ring-wrap">
                <ScoreRing score={summary?.averageFitScore} />
                <div className="hd-ring-value">
                  <strong>{formatScore(summary?.averageFitScore)}</strong>
                  <span>/100</span>
                </div>
                <p className="hd-ring-label">Overall score</p>
              </div>

              <div className="progress-list">
                <Progress label="Color harmony" score={criteria?.colorHarmony} />
                <Progress label="Style matching" score={criteria?.styleMatching} />
                <Progress label="Balance & layering" score={criteria?.balanceLayering} />
                <Progress label="Accessories" score={criteria?.accessories} />
              </div>
            </div>
          </div>

          <div className="journey-card">
            <div className="card-heading">
              <h2>Style Journey</h2>
              <select value={range} onChange={(event) => {
                setRange(event.target.value);
                trackEvent("home_range_changed", { range: event.target.value });
              }}>
                {Object.entries(FIT_RANGES).map(([value, { dropdownLabel }]) => (
                  <option key={value} value={value}>
                    {dropdownLabel}
                  </option>
                ))}
              </select>
            </div>

            <JourneyGraph weeks={selectedRange.weeks} points={journeyPoints} />
          </div>

          <div className="hd-looks">
            <div className="card-heading">
              <h2>Your looks for {selectedRange.dropdownLabel.toLowerCase()}</h2>
              <button
                type="button"
                className="view-analysis-btn"
                aria-label="See all fits in this range"
                onClick={() => {
                  trackEvent("see_fits_clicked", { range });
                  navigate(`/fits?range=${range}`);
                }}
              >
                View all →
              </button>
            </div>

            {fitsError && (
              <p className="preview-empty" role="alert">
                {fitsError}{" "}
                <button type="button" onClick={loadMore}>Try again</button>
              </p>
            )}

            {loading ? (
              <Loader label="Loading fits..." />
            ) : topFits.length > 0 ? (
              <div className="hd-looks-list">
                {topFits.map((fit) => (
                  <div className="hd-look" key={fit.id}>
                    <img src={fit.image} alt={fit.title} />
                    <span className="hd-look-score">{formatScore(fit.score, "/100")}</span>
                    <p className="hd-look-title">{fit.title}</p>
                  </div>
                ))}
              </div>
            ) : !fitsError ? (
              <p className="preview-empty">No fits in this range yet.</p>
            ) : null}
          </div>


        </section>
      </main>
    </div>
  );
};

// Style Journey graph: one x tick per week in the selected range; the line draws once points arrive
function JourneyGraph({ weeks, points }) {
  const width = 430;
  const height = 170;
  const padX = 30;
  const top = 20;
  const bottom = 140;
  const xFor = (index) => (weeks <= 1 ? width / 2 : padX + (index * (width - 2 * padX)) / (weeks - 1));
  const yFor = (score) => bottom - (Math.min(Math.max(score, 0), 100) / 100) * (bottom - top);
  const coords = points.slice(0, weeks).map((point, index) => ({ x: xFor(index), y: yFor(point.score) }));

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
          W{index + 1}
        </text>
      ))}
    </svg>
  );
}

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

function Progress({ label, score }) {
  // Bar width follows the score; an empty bar shows while it is loading
  const percent = typeof score === "number" ? Math.min(Math.max(score, 0), 100) : 0;

  return (
    <div className="progress-item">
      <div className="progress-head">
        <span>{label}</span>
        <span>{formatScore(score, "%")}</span>
      </div>
      <div className="progress-track">
        <div style={{ width: `${percent}%` }}></div>
      </div>
      <small>{criterionNote(score)}</small>
    </div>
  );
}

export default Home;
