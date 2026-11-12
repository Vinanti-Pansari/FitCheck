import React from "react";
import { useNavigate } from "react-router-dom";
import { HeartIcon } from "../../assets/svgs";
import "./FitCard.css";

// One fit as a card: the photo with a like button, then title, subtitle and score.
// Used by My Fits and Favorites so both pages look the same.
const FitCard = ({ fit, liked = false, onToggleLike }) => {
  const navigate = useNavigate();

  return (
  <article className="fit-card">
    <div className="fit-image-wrapper">
      <button
        type="button"
        className="fit-image-btn"
        onClick={() => navigate(`/analysis?fit=${fit.id}`)}
        aria-label={`See style analysis for ${fit.title}`}
      >
        <img src={fit.image} alt={fit.title} />
      </button>

      <button
        type="button"
        className={`fit-like-btn ${liked ? "liked" : ""}`}
        onClick={() => onToggleLike(fit.id)}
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
