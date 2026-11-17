import React from "react";
import { NavLink, useNavigate, useSearchParams } from "react-router-dom";
import Sidebar from "../../components/Sidebar";
import {
  InfoCard,
  OutfitPhoto,
  PaletteChips,
  ScoreBar,
  ScoreRing,
} from "../../components/StyleAnalysis";
import { sampleFits } from "../../data/sampleFits";
import { useAuth } from "../../context/AuthContext";
import { useOutfitAnalysis } from "../../hooks/useOutfitAnalysis";
import "./StyleAnalysis.css";
import { trackEvent } from "../../services/analytics";

import { modelOne as outfitImage } from "../../assets";

// Sample content, shown when the page is opened without an outfitId
const sampleView = (fit) => ({
  title: fit ? fit.title : "The everyday edit",
  name: fit ? fit.title : "The everyday edit",
  styleLabel: "Minimalist",
  facts: [
    { label: "Occasion", value: "Everyday" },
    { label: "Category", value: "Casual" },
  ],
  imageUrl: fit ? fit.image : outfitImage,
  score: fit ? fit.score : 92,
  summary: "Chocolate tailoring, an ivory base, and one considered accessory.",
  note: "Illustrative feedback for this sample outfit.",
  colors: ["brown", "cream", "black"],
  strengths: ["Great color harmony", "Modern and balanced", "Confident look"],
  nextDirection:
    "Keep the calm base and try a textured bag, a more structured shoe, or a contrasting outer layer. One change is enough to make the look feel new.",
  details: [
    { label: "Color harmony", value: 95 },
    { label: "Style matching", value: 92 },
    { label: "Balance and layering", value: 88 },
    { label: "Accessories", value: 86 },
  ],
});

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
  // ?fit=<id> comes from clicking a fit on My Fits or Favorites
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const fit = sampleFits.find((item) => String(item.id) === searchParams.get("fit"));
  // ?outfitId=<id> comes from the upload page after a successful analysis
  const outfitId = searchParams.get("outfitId");

  const { user } = useAuth();
  const { view: liveView, loading, error } = useOutfitAnalysis({
    userId: user?.uid,
    outfitId,
  });

  const isLive = Boolean(outfitId);
  const view = isLive ? liveView || EMPTY_VIEW : sampleView(fit);
  const statusMessage = !isLive ? "" : loading ? "Loading your analysis…" : error || "";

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

            {!isLive && <span className="sample-pill">Sample</span>}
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

          <InfoCard eyebrow={isLive ? "Scores" : "Sample scores"} title="The details">
            {view.details.map((detail) => (
              <ScoreBar key={detail.label} label={detail.label} value={detail.value} />
            ))}
          </InfoCard>
        </section>
      </main>
    </div>
  );
}

export default StyleAnalysis;
