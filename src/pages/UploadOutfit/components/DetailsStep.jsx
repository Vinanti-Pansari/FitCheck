import React from "react";
import { ChevronDownIcon } from "../../../assets/svgs";

const OCCASIONS = ["Everyday", "Work", "Party", "Date night", "Travel"];

// Step 3: outfit name (required) and occasion
const DetailsStep = ({ outfitName, onOutfitNameChange, occasion, onOccasionChange }) => (
  <div className="upload-fields">
    <div className="upload-field">
      <label htmlFor="outfitName">OUTFIT NAME</label>
      <input
        type="text"
        id="outfitName"
        placeholder="e.g. My everyday neutrals"
        value={outfitName}
        onChange={(event) => onOutfitNameChange(event.target.value)}
        maxLength={100}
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
  </div>
);

export default DetailsStep;
