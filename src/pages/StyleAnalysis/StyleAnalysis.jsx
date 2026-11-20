import React from "react";
import { NavLink, useNavigate, useSearchParams } from "react-router-dom";
import Sidebar from "../../components/Sidebar";
import Loader from "../../components/Loader";
import {
  InfoCard,
  OutfitPhoto,
  PaletteChips,
  ScoreBar,
  ScoreRing,
} from "../../components/StyleAnalysis";
import { useAuth } from "../../context/AuthContext";
import { useOutfitAnalysis } from "../../hooks/useOutfitAnalysis";
import "./StyleAnalysis.css";
import { trackEvent } from "../../services/analytics";

// Empty content while the saved analysis loads
const EMPTY_VIEW = {
  title: "",
  name: "",
  styleLabel: "",
  facts: [],
  imageUrl: "",
  score: 0,
  summary: "",
  note: "",
  colors: [],
  strengths: [],
  nextDirection: "",
  details: [],
};

function StyleAnalysis() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  // ?outfitId=<id> comes from the upload page after a successful analysis.
  // ?fit=<id> comes from clicking a fit on My Fits or Favorites; a fit's id is its outfit id.
  const outfitId = searchParams.get("outfitId") || searchParams.get("fit");

  const { user } = useAuth();
  const { view: liveView, loading, error } = useOutfitAnalysis({
    userId: user?.uid,
    outfitId,
  });

  const isLive = Boolean(outfitId);
  const view = liveView || EMPTY_VIEW;
  // Live analysis waits for every request (analysis + photo) before showing content
  const showLoader = isLive && loading;
  const statusMessage = !isLive
    ? "Choose an outfit from My Fits to see its analysis."
    : !loading
      ? error || ""
      : "";

  return (
    <div className="analysis-page style-analysis">
      <Sidebar />

      <main className="analysis-content" data-outfit-id={outfitId || undefined}>
        <header className="analysis-header">
          <div>
            <h1>Style Analysis</h1>
            <p>Aesthetic Analyzer · Look closer at the details.</p>
          </div>

          <NavLink to="/upload" className="new-look-btn" onClick={() => trackEvent("new_look_clicked")}>
            Upload a new look
          </NavLink>
        </header>

        {statusMessage && (
          <p className="analysis-status" role="status">
            {statusMessage}
          </p>
        )}

        {showLoader ? (
          <Loader label="Loading your analysis…" />
        ) : !isLive ? null : (
          <>
            <section className="analysis-hero">
              <OutfitPhoto src={view.imageUrl} alt={view.title} />

              <div className="analysis-overview">
                <p className="analysis-eyebrow">Style analysis</p>
                <h2 className="analysis-title">{view.title}</h2>

                {view.name && (
                  <div className="analysis-style">
                    <p className="analysis-label">Name</p>
                    <p className="analysis-style__name">{view.name}</p>
                  </div>
                )}

                <div className="analysis-facts">
                  {view.facts.map((fact) => (
                    <div key={fact.label} className="analysis-fact">
                      <p className="analysis-label">{fact.label}</p>
                      <span className="analysis-fact__value">{fact.value}</span>
                    </div>
                  ))}
                </div>

                <div className="analysis-summary-row">
                  <ScoreRing score={view.score} />
                  <p>{view.summary}</p>
                </div>

              </div>
            </section>

            <section className="analysis-color-story">
              <InfoCard title="Color story">
                <p>{view.note}</p>
                <PaletteChips colors={view.colors} />
              </InfoCard>
            </section>

            <section className="analysis-cards">
              <InfoCard eyebrow="What works" title="Strengths">
                <ul>
                  {view.strengths.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </InfoCard>

              <InfoCard variant="dark" eyebrow="Next direction" title="Let one piece lead">
                <p>{view.nextDirection}</p>
              </InfoCard>

              <InfoCard eyebrow="Scores" title="The details">
                {view.details.map((detail) => (
                  <ScoreBar key={detail.label} label={detail.label} value={detail.value} />
                ))}
              </InfoCard>
            </section>
          </>
        )}
      </main>
    </div>
  );
}

export default StyleAnalysis;
