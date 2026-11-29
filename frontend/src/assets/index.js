/**
 * Every image in the app, in one place.
 *
 * Import images from here instead of reaching for a file path:
 *   import { modelOne, editorialWoman } from "../../assets";
 *
 * Two kinds live here:
 *  - Bundled images, imported from this folder. The build renames them and
 *    only ships the ones that are used.
 *  - Public images, served straight from public/fitcheck as plain URLs.
 *    They are not bundled, so these are just path strings.
 */

// Bundled images (src/assets)
import aboutCollage from "./about-collage.png";
// The hanger-and-check mark on its own, for use beside live text
import fitcheckMark from "./fitcheck-mark.png";
import homePageFashion from "./home_page_fashion.png";
import modelOne from "./model-1.png";
import modelTwo from "./model-2.jpg";
import modelThree from "./model-3.jpg";
import standingCouple from "./standing-couple-1.png";
import styleMan from "./style-man.png";

export {
  aboutCollage,
  fitcheckMark,
  homePageFashion,
  modelOne,
  modelTwo,
  modelThree,
  standingCouple,
  styleMan,
};

// Public images (public/fitcheck), referenced by URL
export const editorialMan = "/fitcheck/editorial-man.png";
export const editorialWoman = "/fitcheck/editorial-woman.png";
export const heroBrownWide = "/fitcheck/hero-brown-wide.png";
export const standingCoupleBrown = "/fitcheck/standing-couple-brown.png";
export const outfitThumbOne = "/fitcheck/outfit-1.png";
export const outfitThumbTwo = "/fitcheck/outfit-2.png";
export const outfitThumbThree = "/fitcheck/outfit-3.png";
export const outfitThumbFour = "/fitcheck/outfit-4.png";
