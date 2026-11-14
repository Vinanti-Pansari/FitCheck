import React, { useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { HeartIcon } from "../../assets/svgs";
import "./FitCard.css";

// One fit as a card: the photo with a like button, then title, subtitle and score.
// Used by My Fits and Favorites so both pages look the same.
const FitCard = ({ fit, liked = false, onToggleLike }) => {
  const navigate = useNavigate();
  const [hearts, setHearts] = useState([]);
  const clickCount = useRef(0);
  const [bounceKey, setBounceKey] = useState(0);

  // Each click floats a heart up from the like button, then removes it
  const handleLike = () => {
    setBounceKey((k) => k + 1); // new key remounts the icon, so the bounce replays on every click
    const id = `${Date.now()}-${Math.random()}`;
    const dx = Math.round(Math.random() * 40 - 20);
    // Clicks alternate: odd clicks rise up from below, even clicks fall down from above
    const rising = clickCount.current % 2 === 0;
    clickCount.current += 1;
    setHearts((prev) => [...prev, { id, dx, rising }]);
    setTimeout(() => {
      setHearts((prev) => prev.filter((heart) => heart.id !== id));
    }, 900);
    onToggleLike(fit.id);
  };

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
        onClick={handleLike}
        aria-label={liked ? "Remove from liked fits" : "Like this fit"}
        aria-pressed={liked}
      >
        <span
          key={bounceKey}
          className={`fit-heart-icon ${bounceKey ? "bounce" : ""}`}
        >
          <HeartIcon size={18} filled={liked} />
        </span>
      </button>

      {hearts.map(({ id, dx, rising }) => (
        <span
          key={id}
          className={`fit-float-heart ${rising ? "rising" : "falling"}`}
          style={{ "--dx": `${dx}px` }}
          aria-hidden="true"
        >
          ♥
        </span>
      ))}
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
