// Keeps the list of liked outfit ids in this browser (localStorage).

import { useEffect, useState } from "react";

const STORAGE_KEY = "fitcheck-liked-fits";

// Reads the saved list of liked fit ids from this browser
const readLikedIds = () => {
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    const parsed = saved ? JSON.parse(saved) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
};

// Keeps track of which fits the user has liked
export const useLikedFits = () => {
  const [likedIds, setLikedIds] = useState(readLikedIds);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(likedIds));
    } catch {
      // Storage unavailable (private mode, blocked): likes last for this visit only
    }
  }, [likedIds]);

  // True when this outfit is liked
  const isLiked = (id) => likedIds.includes(id);

  // Likes or unlikes an outfit
  const toggleLike = (id) => {
    setLikedIds((previous) =>
      previous.includes(id)
        ? previous.filter((likedId) => likedId !== id)
        : [...previous, id]
    );
  };

  return { likedIds, isLiked, toggleLike };
};
