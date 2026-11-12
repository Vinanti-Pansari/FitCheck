import outfitOne from "../assets/model-1.png";
import outfitTwo from "../assets/model-2.jpg";
import outfitThree from "../assets/model-3.jpg";
import outfitFour from "../assets/style-man.png";

// Time ranges used by the dashboard dropdown and the My Fits link (?range=)
// weeks: how far back the range reaches. label: text shown on My Fits.
export const FIT_RANGES = {
  "1w": { weeks: 1, dropdownLabel: "One week", label: "the last week" },
  "4w": { weeks: 4, dropdownLabel: "Four weeks", label: "the last four weeks" },
  "6w": { weeks: 6, dropdownLabel: "Six weeks", label: "the last six weeks" },
};

// Sample outfits shared by My Fits, Favorites and the dashboard.
// weeksAgo: 0 means this week, 1 means last week, and so on.
export const sampleFits = [
  {
    id: "everyday-edit",
    image: outfitOne,
    title: "The everyday edit",
    subtitle: "Minimalist · Sample look",
    score: "92",
    weeksAgo: 0,
  },
  {
    id: "monochrome",
    image: outfitTwo,
    title: "A little monochrome",
    subtitle: "Streetwear · Sample look",
    score: "88",
    weeksAgo: 1,
  },
  {
    id: "off-duty",
    image: outfitThree,
    title: "Off-duty, on point",
    subtitle: "Casual · Sample look",
    score: "86",
    weeksAgo: 2,
  },
  {
    id: "weekend-layers",
    image: outfitFour,
    title: "Weekend layers",
    subtitle: "Casual · Sample look",
    score: "84",
    weeksAgo: 3,
  },
  {
    id: "test-tile-1",
    image: outfitOne,
    title: "Sunday errands",
    subtitle: "Minimalist · Sample look",
    score: "90",
    weeksAgo: 4,
  },
  {
    id: "test-tile-2",
    image: outfitTwo,
    title: "Tailored after dark",
    subtitle: "Streetwear · Sample look",
    score: "87",
    weeksAgo: 5,
  },
  {
    id: "test-tile-3",
    image: outfitThree,
    title: "Layered and easy",
    subtitle: "Casual · Sample look",
    score: "85",
    weeksAgo: 1,
  },
  {
    id: "test-tile-4",
    image: outfitFour,
    title: "Street-ready neutrals",
    subtitle: "Casual · Sample look",
    score: "83",
    weeksAgo: 0,
  },
];
