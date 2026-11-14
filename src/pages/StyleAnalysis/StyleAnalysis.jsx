import React from "react";
import { NavLink, useSearchParams } from "react-router-dom";
import Sidebar from "../../components/Sidebar";
import { sampleFits } from "../../data/sampleFits";
import "./StyleAnalysis.css";

import { modelOne as outfitImage } from "../../assets";

function StyleAnalysis() {
  // ?fit=<id> comes from clicking a fit on My Fits or Favorites
  const [searchParams] = useSearchParams();
  const fit = sampleFits.find((item) => String(item.id) === searchParams.get("fit"));

  return (
    <div className="analysis-page">
      <Sidebar />

      <main className="analysis-content">
        <header className="analysis-header">
          <div>
            <h1>Style Analysis</h1>
            <p>Aesthetic Analyzer · Look closer at the details.</p>
          </div>

          <NavLink to="/upload" className="new-look-btn">
            Upload a new look
          </NavLink>
        </header>

        <section className="analysis-intro-card">
          <img
            src={fit ? fit.image : outfitImage}
            alt={fit ? fit.title : "The everyday edit outfit"}
            className="analysis-outfit-image"
          />

          <div className="analysis-overview">
            <div className="overview-top">
              <div>
                <p className="category-label">MINIMALIST</p>
                <h2>{fit ? fit.title : "The everyday edit"}</h2>
              </div>

              <span className="sample-label">Sample</span>
            </div>

            <div className="score-row">
              <strong>{fit ? fit.score : 92}</strong>
              <span>/100</span>

              <p>
                A confident mix of
                <br />
                color, shape, and detail.
              </p>
            </div>

            <p className="overview-description">
              Chocolate tailoring, an ivory base, and one considered accessory.
            </p>

            <div className="color-palette">
              <span className="color dark-brown"></span>
              <span className="color cream"></span>
              <span className="color black"></span>
            </div>

            <ul className="analysis-points">
              <li>Great color harmony</li>
              <li>Modern & balanced</li>
              <li>Confident look</li>
            </ul>

            <p className="feedback-text">
              Illustrative feedback for this sample outfit.
            </p>
          </div>
        </section>

        <section className="analysis-bottom-grid">
          <div className="details-card">
            <div className="details-heading">
              <h2>The Details</h2>
              <span>Sample scores</span>
            </div>

            <AnalysisBar label="Color harmony" value="95%" />
            <AnalysisBar label="Style matching" value="92%" />
            <AnalysisBar label="Balance & layering" value="88%" />
            <AnalysisBar label="Accessories" value="86%" />
          </div>

          <div className="direction-card">
            <p className="category-label">YOUR NEXT DIRECTION</p>

            <h2>Let one detail lead.</h2>

            <p>
              Keep the calm base and try a textured bag, a more structured shoe,
              or a contrasting outer layer. One change is enough to make the
              look feel new.
            </p>

            <button className="explore-btn">Explore suggestions</button>
          </div>
        </section>
      </main>
    </div>
  );
}

function AnalysisBar({ label, value }) {
  return (
    <div className="analysis-bar">
      <div className="bar-label">
        <span>{label}</span>
        <span>{value}</span>
      </div>

      <div className="bar-background">
        <div className="bar-value" style={{ width: value }}></div>
      </div>
    </div>
  );
}

export default StyleAnalysis;
