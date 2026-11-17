import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import Sidebar from "../../components/Sidebar";
import { JourneyChart, UploadCloudIcon } from "../../assets/svgs";
import Loader from "../../components/Loader";
import { FIT_RANGES } from "../../data/sampleFits";
import { useFits } from "../../hooks/useFits";
import "./Home.css";
import { trackEvent } from "../../services/analytics";

const Home = () => {
  const navigate = useNavigate();
  const [range, setRange] = useState("6w");
  // Load every fit at once, because the preview needs the top scores
  const { fits: allFits, loading } = useFits({ pageSize: 50 });

  // Top four fits by score that fall inside the selected range
  const selectedRange = FIT_RANGES[range];
  const topFits = allFits
    .filter((fit) => fit.weeksAgo < selectedRange.weeks)
    .sort((a, b) => Number(b.score) - Number(a.score))
    .slice(0, 4);

  return (
    <div className="home-page">
      <Sidebar />

      <main className="home-content">
        <header className="home-header">
          <div>
            <h1>Hi, Sammy.</h1>
            <p>A little inspiration for your next great outfit.</p>
          </div>

          <button
            className="upload-outfit-btn"
            onClick={() => {
              trackEvent("upload_outfit_clicked", { from: "home" });
              navigate("/upload");
            }}
          >
            <UploadCloudIcon size={16} /> &nbsp; Upload Outfit
          </button>
        </header>

        <section className="stats-grid">
          <div className="stat-card">
            <strong>4</strong>
            <span>Looks in preview</span>
          </div>

          <div className="stat-card">
            <strong>89</strong>
            <span>Sample average score</span>
          </div>

          <div className="stat-card">
            <strong>0</strong>
            <span>Saved inspiration</span>
          </div>

          <div className="stat-card">
            <strong>0</strong>
            <span>Style ideas tried</span>
          </div>
        </section>

        <section className="dashboard-grid">
          <div className="analysis-card">
            <div className="card-heading">
              <h2>Recent Analysis</h2>
              <span className="sample-tag">Sample</span>
            </div>

            <div className="analysis-summary">
              <div className="outfit-placeholder">♙</div>

              <div>
                <small>Fit Score</small>
                <div className="fit-score">
                  92/100
                </div>

              </div>
              {/* <span className="score-tag">A beautifully balanced look</span> */}
            </div>

            <div className="progress-list">
              <Progress label="Color harmony" value="95%" />
              <Progress label="Style matching" value="92%" />
              <Progress label="Balance & layering" value="88%" />
              <Progress label="Accessories" value="86%" />
            </div>

            <button className="view-analysis-btn" onClick={() => trackEvent("view_analysis_clicked")}>View analysis</button>
          </div>

          <div className="right-column">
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

              <JourneyChart className="journey-chart" />

              <div className="weeks">
                <span>Week 1</span>
                <span>Week 2</span>
                <span>Week 3</span>
                <span>Week 4</span>
                <span>Week 5</span>
                <span>Week 6</span>
              </div>

              <p className="chart-caption">
                Sample style journey · illustration of progress over time
              </p>
            </div>

            <div className="photo-preview">
              {loading ? (
                <Loader label="Loading fits..." />
              ) : topFits.length > 0 ? (
                <div className="photo-preview-list">
                  {topFits.map((fit) => (
                    <img
                      key={fit.id}
                      src={fit.image}
                      alt={fit.title}
                      className="preview-photo"
                    />
                  ))}
                </div>
              ) : (
                <p className="preview-empty">No fits in this range yet.</p>
              )}

              <button
                type="button"
                className="preview-more-btn"
                aria-label="See all fits in this range"
                onClick={() => {
                  trackEvent("see_fits_clicked", { range });
                  navigate(`/fits?range=${range}`);
                }}
              >
                →
              </button>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}

function Progress({ label, value }) {
  return (
    <div className="progress-item">
      <div>
        <span>{label}</span>
        <span>{value}</span>
      </div>
      <div className="progress-track">
        <div style={{ width: value }}></div>
      </div>
    </div>
  );
}

export default Home;
