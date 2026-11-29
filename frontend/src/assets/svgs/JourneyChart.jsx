// Sample "Style Journey" line chart shown on the Dashboard
const JourneyChart = ({ className = "" }) => (
  <svg
    className={className}
    viewBox="0 0 430 150"
    role="img"
    aria-label="Style journey chart"
  >
    <line x1="30" y1="30" x2="400" y2="30" />
    <line x1="30" y1="65" x2="400" y2="65" />
    <line x1="30" y1="100" x2="400" y2="100" />

    <polyline points="30,88 105,73 175,82 250,42 325,25 400,5" />

    <circle cx="30" cy="88" r="3" />
    <circle cx="105" cy="73" r="3" />
    <circle cx="175" cy="82" r="3" />
    <circle cx="250" cy="42" r="3" />
    <circle cx="325" cy="25" r="3" />
    <circle cx="400" cy="5" r="3" />
  </svg>
);

export default JourneyChart;
