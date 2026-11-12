import { useCallback, useEffect, useRef, useState } from "react";
import { sampleFits } from "../data/sampleFits";

const DEFAULT_PAGE_SIZE = 4;

// Fetches one page of fits. For now it reads the sample data;
// when the backend is ready, replace this with a real API call.
const fetchFitsPage = ({ page, pageSize }) =>
  new Promise((resolve) => {
    setTimeout(() => {
      const start = (page - 1) * pageSize;
      resolve({
        items: sampleFits.slice(start, start + pageSize),
        total: sampleFits.length,
      });
    }, 400);
  });

// The single place the fits list comes from.
// Returns the fits loaded so far and loadMore() to fetch the next page.
export const useFits = ({ pageSize = DEFAULT_PAGE_SIZE } = {}) => {
  const [fits, setFits] = useState([]);
  const [page, setPage] = useState(0);
  const [hasMore, setHasMore] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const busyRef = useRef(false);

  const loadMore = useCallback(() => {
    if (busyRef.current || !hasMore) return;

    busyRef.current = true;
    setLoading(true);
    setError(null);
    const nextPage = page + 1;

    fetchFitsPage({ page: nextPage, pageSize })
      .then(({ items, total }) => {
        setFits((previous) => [...previous, ...items]);
        setPage(nextPage);
        setHasMore(nextPage * pageSize < total);
      })
      .catch((err) => setError(err))
      .finally(() => {
        busyRef.current = false;
        setLoading(false);
      });
  }, [page, pageSize, hasMore]);

  // Load the first page when the list mounts
  useEffect(() => {
    loadMore();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return { fits, loading, error, hasMore, loadMore };
};
