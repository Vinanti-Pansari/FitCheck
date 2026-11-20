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
export const useFits = ({ fetchList = getMyFitList } = {}) => {
  const [fits, setFits] = useState([]);
  const [nextPage, setNextPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const busyRef = useRef(false);

  const loadMore = useCallback(() => {
    if (busyRef.current || !hasMore) return;

    busyRef.current = true;
    setLoading(true);
    setError(null);
    const page = nextPage;

    fetchList({ page })
      .then(({ outfits, pagination }) => {
        const newFits = outfits.map(toFit);
        // Page 1 replaces the list; later pages are added to the end
        setFits((previous) => (page === 1 ? newFits : [...previous, ...newFits]));
        setNextPage(page + 1);
        setHasMore(Boolean(pagination?.hasNextPage));
      })
      .catch((err) =>
        setError(getErrorMessage(err, "We could not load your fits. Please try again."))
      )
      .finally(() => {
        busyRef.current = false;
        setLoading(false);
      });
  }, [hasMore, nextPage, fetchList]);

  // Load the first page when the list mounts
  useEffect(() => {
    loadMore();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return { fits, loading, error, hasMore, loadMore };
};
