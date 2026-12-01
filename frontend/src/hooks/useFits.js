// Loads the user's outfits (My Fits or Favorites) page by page from the API,
// and reloads from page 1 when the category filter changes.

import { useCallback, useEffect, useRef, useState } from "react";
import { getMyFitList } from "../services/fitsApi";
import { getErrorMessage } from "../services/apiError";

// Turns one outfit from the API into the shape FitCard expects.
// photoUrl is a signed Storage link from the API, so the image can be shown directly.
const toFit = (outfit) => ({
  id: outfit.outfitId,
  image: outfit.photoUrl,
  title: outfit.outfitName || "Untitled outfit",
  subtitle: [outfit.category, outfit.occasion].filter(Boolean).join(" · ") || "Outfit",
  score: outfit.averageOutfitScore,
  // The occasion saved with the outfit
  occasion: outfit.occasion || "",
  // The API does not send a date yet, so weeksAgo is left unset
  weeksAgo: undefined,
});

// The single place the fits list comes from. Every fit comes from the API; nothing is sample data.
// Loads one page at a time. The API's pagination.hasNextPage says whether another page exists.
// loadMore() loads the next page (or retries after an error).
// fetchList picks the endpoint: My Fits uses getMyFitList (the default), Favorites passes getFavouriteList.
// resetKey: when it changes (for example a new category filter), the list starts again from page 1.
export const useFits = ({ fetchList = getMyFitList, resetKey } = {}) => {
  const [fits, setFits] = useState([]);
  const [nextPage, setNextPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const busyRef = useRef(false);
  // Answers from an older request (for example the previous filter) are ignored
  const requestRef = useRef(0);

  const loadPage = useCallback(
    (page) => {
      busyRef.current = true;
      requestRef.current += 1;
      const requestId = requestRef.current;
      setLoading(true);
      setError(null);

      fetchList({ page })
        .then(({ outfits, pagination }) => {
          if (requestId !== requestRef.current) return;
          const newFits = outfits.map(toFit);
          // Page 1 replaces the list; later pages are added to the end
          setFits((previous) => (page === 1 ? newFits : [...previous, ...newFits]));
          setNextPage(page + 1);
          setHasMore(Boolean(pagination?.hasNextPage));
        })
        .catch((err) => {
          if (requestId !== requestRef.current) return;
          setError(getErrorMessage(err, "We could not load your fits. Please try again."));
        })
        .finally(() => {
          if (requestId !== requestRef.current) return;
          busyRef.current = false;
          setLoading(false);
        });
    },
    [fetchList]
  );

  const loadMore = useCallback(() => {
    if (busyRef.current || !hasMore) return;
    loadPage(nextPage);
  }, [hasMore, nextPage, loadPage]);

  // Load the first page when the list mounts, and again whenever resetKey changes
  useEffect(() => {
    setFits([]);
    setNextPage(1);
    setHasMore(true);
    loadPage(1);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [resetKey]);

  return { fits, loading, error, hasMore, loadMore };
};
