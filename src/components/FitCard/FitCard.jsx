import React from "react";
import { useNavigate } from "react-router-dom";
import { HeartIcon, LightbulbIcon } from "../../assets/svgs";
import { trackEvent } from "../../services/analytics";
import "./FitCard.css";

// One fit as a card: the photo with a like button, then title, subtitle and score.
// Used by My Fits and Favorites so both pages look the same.
const FitCard = ({ fit, liked = false, onToggleLike }) => {
  const navigate = useNavigate();

  // Clicks on the card's own text (title, subtitle, score). Clicks on the
  // buttons are tracked by their own handlers below, so they are skipped here.
  const handleCardClick = (event) => {
    if (event.target.closest("button")) return;
    trackEvent("fit_card_click", { screen: window.location.pathname });
  };

  const handleImageClick = () => {
    trackEvent("fit_upload_image_click", { screen: window.location.pathname });
    navigate(`/analysis?fit=${fit.id}`);
  };

  const handleTipsClick = () => {
    trackEvent("fit_tips_click", { screen: window.location.pathname });
    navigate(`/tips?outfitId=${fit.id}`);
  };

  const handleLikeClick = () => {
    trackEvent(liked ? "fit_unliked" : "fit_liked", { screen: window.location.pathname });
    onToggleLike(fit.id);
  };

  return (
    <article className="fit-card" onClick={handleCardClick}>
      <div className="fit-image-wrapper">
        <button
          type="button"
          className="fit-image-btn"
          onClick={handleImageClick}
          aria-label={`See style analysis for ${fit.title}`}
        >
          <img src={fit.image} alt={fit.title} />
        </button>

        <button
          type="button"
          className="fit-tips-btn"
          onClick={handleTipsClick}
          aria-label={`Style tips for ${fit.title}`}
          title="Style tips"
        >
          <LightbulbIcon size={16} />
        </button>

        <button
          type="button"
          className={`fit-like-btn ${liked ? "liked" : ""}`}
          onClick={handleLikeClick}
          aria-label={liked ? "Remove from liked fits" : "Like this fit"}
          aria-pressed={liked}
        >
          <HeartIcon size={18} filled={liked} />
        </button>
      </div>

      <div className="fit-card-content">
        <div>
          <h2>{fit.title}</h2>
          <p>{fit.subtitle}</p>
        </div>

        <span className="fit-score">{fit.score}</span>
      </div>
    </article>
  );
};

export default FitCard;
