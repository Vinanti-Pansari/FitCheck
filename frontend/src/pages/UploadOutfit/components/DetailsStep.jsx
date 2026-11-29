import React from "react";
import { ChevronDownIcon } from "../../../assets/svgs";
import { AESTHETICS } from "../../../data/aesthetics";

const OCCASIONS = [
  "Everyday",
  "Work",
  "Interview",
  "Party",
  "Night out",
  "Date night",
  "Brunch",
  "Wedding",
  "Holiday",
  "Workout",
  "Travel",
];

// Step 3: outfit name (required) and occasion
const DetailsStep = ({
  outfitName,
  onOutfitNameChange,
  occasion,
  onOccasionChange,
  aesthetic,
  onAestheticChange,
}) => (
  <div className="upload-fields">
    <div className="upload-field">
      <label htmlFor="outfitName">OUTFIT NAME</label>
      <input
        type="text"
        id="outfitName"
        placeholder="e.g. My everyday neutrals"
        value={outfitName}
        onChange={(event) => onOutfitNameChange(event.target.value)}
        required
      />
    </div>

    <div className="upload-field">
      <label htmlFor="occasion">THE OCCASION</label>
      <div className="select-wrap">
        <select id="occasion" value={occasion} onChange={(event) => onOccasionChange(event.target.value)}>
          {OCCASIONS.map((item) => (
            <option key={item}>{item}</option>
          ))}
        </select>
        <span className="select-icon">
          <ChevronDownIcon size={18} />
        </span>
      </div>
    </div>

    <div className="upload-field">
      <label id="aesthetic-label">THE STYLE</label>

      <div className="style-chips" role="group" aria-labelledby="aesthetic-label">
        {AESTHETICS.map((item) => (
          <button
            key={item}
            type="button"
            className={`style-chip ${aesthetic === item ? "selected" : ""}`}
            aria-pressed={aesthetic === item}
            onClick={() => onAestheticChange(aesthetic === item ? "" : item)}
          >
            {item}
          </button>
        ))}
      </div>
    </div>
  </div>
);

export default DetailsStep;
