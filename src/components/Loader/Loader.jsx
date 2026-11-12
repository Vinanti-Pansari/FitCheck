import React from "react";
import "./Loader.css";

// Shows a spinner while a list is loading
const Loader = ({ label = "Loading..." }) => (
  <div className="app-loader" role="status" aria-live="polite">
    <span className="app-loader-spinner" aria-hidden="true"></span>
    <span className="app-loader-label">{label}</span>
  </div>
);

export default Loader;
