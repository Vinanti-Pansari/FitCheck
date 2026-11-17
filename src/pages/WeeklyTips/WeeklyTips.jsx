import React from "react";
import Sidebar from "../../components/Sidebar";
import "./WeeklyTips.css";
import { trackEvent } from "../../services/analytics";

import { modelOne as tipImage } from "../../assets";

function WeeklyTips() {
  return (
    <div className="tips-page">
      <Sidebar />

      <main className="tips-content">
        <header className="tips-header">
          <h1>Weekly Style Tips</h1>
          <p>StyleMentor · Small ideas. Fresh possibilities.</p>
        </header>

        <section className="featured-tip">
          <div className="featured-tip-content">
            <p className="tip-label">THE WEEKLY EDIT / 01</p>

            <h2>
              Make neutrals
              <br />
              feel anything but basic.
            </h2>

            <p className="featured-description">
              Chocolate, cream, and black make an easy starting point. Add depth
              with a mix of fabrics and one piece with a little structure.
            </p>

            <button className="inspiration-btn" onClick={() => trackEvent("tip_inspiration_clicked")}>
              Find your inspiration
            </button>
          </div>

          <img
            src={tipImage}
            alt="Neutral outfit inspiration"
            className="featured-tip-image"
          />
        </section>

        <section className="tips-grid">
          <TipCard
            number="01"
            title="Add a little texture"
            description="Try a suede bag, ribbed knit, or woven belt with a simple outfit. Let the texture do the talking."
          />

          <TipCard
            number="02"
            title="Play with proportions"
            description="Balance a relaxed top with a cleaner trouser, or give a tailored piece more room with a wide-leg silhouette."
          />

          <TipCard
            number="03"
            title="Repeat your favorite color"
            description="Choose a color you already love and echo it in one accessory. A little repetition brings an outfit together."
          />
        </section>

        <p className="tips-note">
          A sample weekly edit to explore. Personalized recommendations will
          appear when connected.
        </p>
      </main>
    </div>
  );
}

function TipCard({ number, title, description }) {
  return (
    <article className="tip-card">
      <span className="tip-number">{number}</span>

      <h2>{title}</h2>

      <p>{description}</p>

      <button className="try-tip-btn" onClick={() => trackEvent("tip_try_clicked", { tip: title })}>I'll try this</button>
    </article>
  );
}

export default WeeklyTips;
