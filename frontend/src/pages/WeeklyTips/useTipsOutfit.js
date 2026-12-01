// Loads the outfit photo shown on the Weekly Tips page.

import { useEffect, useState } from "react";
import { getOutfitPhotoUrl } from "../../services/analysisApi";

/**
 * Loads the outfit photo for the Tips page.
 * A failure only leaves the photo out; the tips and occasion still show.
 */
export const useOutfitPhoto = ({ userId, outfitId }) => {
  const [state, setState] = useState({ loading: false, photoUrl: "" });

  useEffect(() => {
    if (!userId || !outfitId) {
      setState({ loading: false, photoUrl: "" });
      return undefined;
    }

    let active = true;
    let localUrl = "";
    setState({ loading: true, photoUrl: "" });

    getOutfitPhotoUrl({ outfitId })
      .then((url) => {
        if (!active) {
          if (url.startsWith("blob:")) URL.revokeObjectURL(url);
          return;
        }
        localUrl = url;
        setState({ loading: false, photoUrl: url });
      })
      .catch((err) => {
        console.error("Load outfit photo error:", err);
        if (active) setState({ loading: false, photoUrl: "" });
      });

    return () => {
      active = false;
      if (localUrl.startsWith("blob:")) URL.revokeObjectURL(localUrl);
    };
  }, [userId, outfitId]);

  return state;
};

export default useOutfitPhoto;
