import React, { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import Sidebar from "../../components/Sidebar";
import Loader from "../../components/Loader";
import "./WeeklyTips.css";
import "./OutfitAnalysis.css";
import { useAuth } from "../../context/AuthContext";
import { getStyleTipsReply } from "../../services/tipsApi";
import { getErrorMessage } from "../../services/apiError";
import { useOutfitPhoto } from "./useTipsOutfit";


// ?outfitId=... (from the bulb on a fit) shows that outfit's tips from the API.
// Without it there is nothing to show, so the page asks for an outfit.
function WeeklyTips() {
  const [searchParams] = useSearchParams();
  const outfitId = searchParams.get("outfitId");

  return (
    <div className="tips-page">
      <Sidebar />

      <main className="tips-content">
        {outfitId ? (
          <OutfitTips outfitId={outfitId} />
        ) : (
          <p className="look-status" role="status">
            Open style tips from an outfit in My Fits to see them here.
          </p>
        )}
      </main>
    </div>
  );
}

// Icons cycle through the tips: hanger, upload, diamond
function HangerIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M12 7.5V6a2 2 0 1 0-2-2" />
      <path d="M12 7.5 3 14.2c-.5.4-.2 1.3.5 1.3h17c.7 0 1-.9.5-1.3L12 7.5z" />
    </svg>
  );
}

function UploadIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M7 18a4 4 0 0 1-.5-8A6 6 0 0 1 18 9a4 4 0 0 1 1 8H7z" />
      <path d="M12 13v5M9.5 15.5 12 13l2.5 2.5" />
    </svg>
  );
}

function DiamondIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M6 4h12l4 5-10 11L2 9z" />
      <path d="M2 9h20M9 4l3 5 3-5M12 9v11" />
    </svg>
  );
}

const TIP_ICONS = [HangerIcon, UploadIcon, DiamondIcon];

// Shared Outfit Analysis layout: the best occasion is the header block, then the photo on the left
// and the tips on the right. The tips column scrolls with the page, so more tips can be added.
function OutfitLayout({ photoUrl, photoAlt = "Your outfit", bestOccasion, occasionReason, loading = false, children }) {
  const navigate = useNavigate();

  return (
    <>
      <header className="look-header">
        <button type="button" className="look-back" onClick={() => navigate(-1)} aria-label="Go back">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M19 12H5M11 6l-6 6 6 6" />
          </svg>
        </button>
        <div>
          <h1>Outfit Tips</h1>
          <p>Style insights and tailored tips for your look.</p>
        </div>
      </header>

      {bestOccasion && (
        <section className="look-hero">
          <p className="look-eyebrow">Best occasion</p>
          <h2 className="look-hero-title">Made for {bestOccasion}</h2>
          {occasionReason && <p className="look-hero-text">{occasionReason}</p>}
        </section>
      )}

      <section className="look-body">
        {photoUrl && (
          <div className="look-left">
            <figure className="look-photo">
              <img src={photoUrl} alt={photoAlt} />
            </figure>
          </div>
        )}

        <div className="look-right">
          {!loading && (
            <div className="look-heading">
              <h2>Style tips</h2>
            </div>
          )}
          {children}
        </div>
      </section>
    </>
  );
}

// Numbered tip cards. New tips are added to the list and the list scrolls.
function TipList({ tips }) {
  return (
    <ol className="look-tips" aria-label="Style tips">
      {tips.map((tip, index) => {
        const Icon = TIP_ICONS[index % TIP_ICONS.length];
        return (
          <li className="look-tip" key={index}>
            <span className="look-icon">
              <Icon />
            </span>
            <span className="look-rule" aria-hidden="true" />
            <div className="look-tip-body">
              <span className="look-number">{String(index + 1).padStart(2, "0")}</span>
              <p>{tip}</p>
            </div>
          </li>
        );
      })}
    </ol>
  );
}

// One outfit from the API: the style-tips reply gives the tips, best_occasion and occasion_reason.
// The photo loads separately; a photo failure only leaves the photo out.
function OutfitTips({ outfitId }) {
  const { user } = useAuth();
  const photo = useOutfitPhoto({ userId: user?.uid, outfitId });
  const [reply, setReply] = useState(null);
  const [tipsLoading, setTipsLoading] = useState(false);
  const [tipsError, setTipsError] = useState(null);
  const [attempt, setAttempt] = useState(0);

  // GET /outfits/{outfitId}/style-tips
  useEffect(() => {
    let active = true;
    setTipsLoading(true);
    setTipsError(null);

    getStyleTipsReply({ outfitId })
      .then((data) => {
        if (active) {
          setReply({
            tips: data.tips,
            bestOccasion: data.best_occasion || "",
            occasionReason: data.occasion_reason || "",
          });
        }
      })
      .catch((err) => {
        if (active) setTipsError(getErrorMessage(err, "We could not load style tips for this outfit."));
      })
      .finally(() => {
        if (active) setTipsLoading(false);
      });

    return () => {
      active = false;
    };
  }, [outfitId, attempt]);

  const tips = reply?.tips || [];

  return (
    <>
      {tipsError && !tipsLoading && <p className="look-status" role="alert">{tipsError}</p>}

      <OutfitLayout
        photoUrl={photo.photoUrl}
        bestOccasion={reply?.bestOccasion || ""}
        occasionReason={reply?.occasionReason || ""}
        loading={tipsLoading}
      >
        {tipsLoading && <Loader label="Loading style tips..." />}

        {tipsError && !tipsLoading && (
          <p className="look-status">
            <button type="button" onClick={() => setAttempt((count) => count + 1)}>Try again</button>
          </p>
        )}

        {!tipsLoading && !tipsError && tips.length === 0 && (
          <p className="look-status">No style tips for this outfit yet.</p>
        )}

        {!tipsLoading && tips.length > 0 && <TipList tips={tips} />}
      </OutfitLayout>
    </>
  );
}

export default WeeklyTips;
