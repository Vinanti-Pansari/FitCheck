import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import Sidebar from "../../components/Sidebar";
import { ChartIcon, HeartIcon, UploadCloudIcon } from "../../assets/svgs";
import Loader from "../../components/Loader";
import ScoreRing from "../../components/ScoreRing";
import Progress from "../../components/Progress";
import JourneyGraph from "../../components/JourneyGraph";
import homeBannerRack from "../../assets/home-banner-rack.png";
import emptyTshirt from "../../assets/home-empty-tshirt.png";
import emptyPath from "../../assets/home-empty-path.png";
import { FIT_RANGES } from "../../data/fitRanges";
import { useStyleJourney } from "../../hooks/useStyleJourney";
import { useAverageAnalysis } from "../../hooks/useAverageAnalysis";
import { useAppState } from "../../redux/reduxHooks";
import "./Home.css";
import { trackEvent } from "../../services/analytics";

// Rounds a score for display, or shows a dash while it is not loaded yet
const formatScore = (value, suffix = "") =>
  typeof value === "number" ? `${Math.round(value)}${suffix}` : "—";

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
  // Style Journey weeks from getStyleJourney, oldest first
  const { weeks, loading: journeyLoading, error: journeyError, reload: reloadJourney } = useStyleJourney();
  // Dashboard averages from getAverageAnalysis
  const { summary, error: summaryError } = useAverageAnalysis();
  const criteria = summary?.averageStyleCriteriaScores;

  const selectedRange = FIT_RANGES[range];
  // The first N weeks of the response, where N is the selected range (One week = week 1)
  const rangeWeeks = weeks.slice(0, selectedRange.weeks);
  // One graph point per week, labelled with the API's week number; a week with no score has no point
  const journeyPoints = rangeWeeks.map((week) => ({
    score: week.averageOutfitScore,
    label: `W${week.week}`,
  }));
  const hasJourneyScores = rangeWeeks.some((week) => typeof week.averageOutfitScore === "number");
  // Top five outfits by score from the selected range
  const topPhotos = rangeWeeks
    .flatMap((week) => week.outfits)
    .sort((a, b) => Number(b.averageOutfitScore) - Number(a.averageOutfitScore))
    .slice(0, 5);
  // No outfits uploaded yet: show the empty panels instead of zero scores and an empty chart
  const hasNoOutfits =
    summary?.uploadedOutfitsCount === 0 && weeks.every((week) => week.outfits.length === 0);
  const goUpload = (from) => {
    trackEvent("upload_outfit_clicked", { from });
    navigate("/upload");
  };
  return (
    <div className="home-page">
      <Sidebar />

      <main className="home-content">
        <section className="hd-hero">
          <img className="hd-hero-art" src={homeBannerRack} alt="" aria-hidden="true" />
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
              <strong>{formatScore(summary ? summary.uploadedOutfitsCount ?? 0 : undefined)}</strong>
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
              <strong>{formatScore(summary ? summary.savedInspirationsCount ?? 0 : undefined)}</strong>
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

            {hasNoOutfits ? (
              <div className="hd-empty">
                <img className="hd-empty-art hd-empty-art-tshirt" src={emptyTshirt} alt="" aria-hidden="true" />
                <p className="hd-empty-title">No outfit data yet</p>
                <p className="hd-empty-text">Upload your first outfit to see your style insights and analysis here.</p>
                <button type="button" className="upload-outfit-btn" onClick={() => goUpload("analysis_empty")}>
                  <UploadCloudIcon size={16} />
                  Upload New Outfit
                </button>
              </div>
            ) : (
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
            )}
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

            {journeyLoading ? (
              <Loader label="Loading your style journey..." />
            ) : journeyError ? (
              <p className="preview-empty" role="alert">
                {journeyError}{" "}
                <button type="button" onClick={reloadJourney}>Try again</button>
              </p>
            ) : !hasJourneyScores ? (
              <div className="hd-empty">
                <img className="hd-empty-art hd-empty-art-path" src={emptyPath} alt="" aria-hidden="true" />
                <p className="hd-empty-title">Your style journey is empty!</p>
                <p className="hd-empty-text">Start uploading outfits to track your progress over time.</p>
              </div>
            ) : (
              <JourneyGraph weeks={selectedRange.weeks} points={journeyPoints} />
            )}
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

            {journeyError && !journeyLoading && (
              <p className="preview-empty" role="alert">
                {journeyError}{" "}
                <button type="button" onClick={reloadJourney}>Try again</button>
              </p>
            )}

            {journeyLoading ? (
              <Loader label="Loading fits..." />
            ) : topPhotos.length > 0 ? (
              <div className="hd-looks-list">
                {topPhotos.map((outfit) => (
                  <div className="hd-look" key={outfit.outfitId}>
                    <img src={outfit.photoUrl} alt={outfit.outfitName || "Outfit"} />
                    <span className="hd-look-score">{formatScore(outfit.averageOutfitScore, "/100")}</span>
                    <p className="hd-look-title">{outfit.outfitName || "Untitled outfit"}</p>
                  </div>
                ))}
              </div>
            ) : !journeyError ? (
              <p className="preview-empty">No fits in this range yet.</p>
            ) : null}
          </div>


        </section>
      </main>
    </div>
  );
};

export default Home;
