import React from "react";
import Sidebar from "../../components/Sidebar";
import FitCard from "../../components/FitCard";
import Loader from "../../components/Loader";
import { useFits } from "../../hooks/useFits";
import { useInfiniteScroll } from "../../hooks/useInfiniteScroll";
import { useLikedFits } from "../../hooks/useLikedFits";
import "./Favorites.css";

import outfitOne from "../../assets/model-1.png";
import outfitTwo from "../../assets/model-2.jpg";
import outfitThree from "../../assets/style-man.png";
import outfitFour from "../../assets/model-3.jpg";

const Favorites = () => {
  const { likedIds, toggleLike } = useLikedFits();
  // Load every fit at once, because liked fits can sit on any page
  const { fits: allFits, loading, hasMore, loadMore } = useFits({ pageSize: 50 });
  const sentinelRef = useInfiniteScroll({ onEndReached: loadMore, hasMore, loading });

  // Fits the user liked on My Fits
  const likedFits = allFits.filter((fit) => likedIds.includes(fit.id));

  const looks = [
    {
      image: outfitOne,
      title: "The everyday edit",
      category: "Minimalist",
      score: "92",
    },
    {
      image: outfitTwo,
      title: "A little monochrome",
      category: "Streetwear",
      score: "88",
    },
    {
      image: outfitThree,
      title: "Off-duty, on point",
      category: "Casual",
      score: "85",
    },
    {
      image: outfitFour,
      title: "Weekend layers",
      category: "Casual",
      score: "87",
    },
  ];

  return (
    <div className="inspiration-page">
      <Sidebar />

      <main className="inspiration-content">
        <header className="inspiration-header">
          <div>
            <h1>Favorites</h1>
            <p>Save a direction. Then make it your own.</p>
          </div>


        </header>

        <div className="inspiration-filters">
          <button className="filter-btn active">All</button>
          <button className="filter-btn">Minimalist</button>
          <button className="filter-btn">Streetwear</button>
          <button className="filter-btn">Casual</button>
          <button className="filter-btn">Saved ({likedFits.length})</button>
        </div>



        <section className="liked-fits-section">
          <h2 className="liked-title">Your liked fits</h2>

          {loading && allFits.length === 0 ? (
            <Loader label="Loading your liked fits..." />
          ) : likedFits.length === 0 ? (
            <p className="liked-empty">
              Tap the heart on a fit in My Fits to save it here.
            </p>
          ) : (
            <section className="fits-grid">
              {likedFits.map((fit) => (
                <FitCard
                  key={fit.id}
                  fit={fit}
                  liked
                  onToggleLike={toggleLike}
                />
              ))}
            </section>
          )}

          <div ref={sentinelRef} className="infinite-sentinel" aria-hidden="true" />
        </section>
      </main>
    </div>
  );
};

export default Favorites;
