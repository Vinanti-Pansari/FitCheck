// Hex values for the colour names the analysis returns.
// Any name not listed here gets a neutral swatch.
const COLOR_HEX = {
  black: "#1f1b17",
  white: "#ffffff",
  cream: "#efe6d2",
  beige: "#d9c7a7",
  tan: "#c9a77c",
  brown: "#6b4a32",
  gray: "#9a9a9a",
  grey: "#9a9a9a",
  navy: "#1f2f56",
  blue: "#2f5da8",
  "royal blue": "#2b4fb5",
  "light blue": "#9cc3e6",
  red: "#c8412f",
  "orange-red": "#e4572e",
  orange: "#e8833a",
  pink: "#e88aa6",
  yellow: "#f2c14e",
  green: "#5f8a58",
  "soft green": "#a9c49a",
  olive: "#7d7d3f",
  purple: "#7b5ea7",
};

const FALLBACK_SWATCH = "#d9cfc2";

// Turns a colour name (or a hex / rgb value) into a CSS colour
const resolveColor = (value) => {
  const text = String(value).trim();
  const key = text.toLowerCase();
  if (COLOR_HEX[key]) return COLOR_HEX[key];
  if (key.startsWith("#") || key.startsWith("rgb")) return text;
  return FALLBACK_SWATCH;
};

// Row of round colour swatches; the colour name shows on hover and for screen readers
const PaletteChips = ({ colors = [] }) => {
  if (colors.length === 0) return null;

  return (
    <ul className="palette-dots">
      {colors.map((color) => (
        <li key={color} className="palette-dot">
          <span
            className="palette-dot__circle"
            style={{ backgroundColor: resolveColor(color) }}
            title={color}
            role="img"
            aria-label={color}
          />
        </li>
      ))}
    </ul>
  );
};

export default PaletteChips;
