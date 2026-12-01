// Loads the next page when the user scrolls to the end of a list.

import { useEffect, useRef } from "react";

// Web version of React Native's onEndReached.
// Put the returned ref on an empty element at the end of a list. When it scrolls
// into view, onEndReached runs. Nothing runs while loading or when there is no more data.
export const useInfiniteScroll = ({ onEndReached, hasMore, loading }) => {
  const sentinelRef = useRef(null);

  useEffect(() => {
    const sentinel = sentinelRef.current;
    if (!sentinel || !hasMore || loading) return undefined;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) onEndReached();
      },
      { rootMargin: "200px 0px" }
    );

    observer.observe(sentinel);
    return () => observer.disconnect();
  }, [onEndReached, hasMore, loading]);

  return sentinelRef;
};
