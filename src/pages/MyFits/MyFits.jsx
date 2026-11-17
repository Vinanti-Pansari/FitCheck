import React from "react";
import { NavLink, useSearchParams } from "react-router-dom";
import Sidebar from "../../components/Sidebar";
import FitCard from "../../components/FitCard";
import { UploadCloudIcon } from "../../assets/svgs";
import Loader from "../../components/Loader";
import { FIT_RANGES } from "../../data/sampleFits";
import { useFits } from "../../hooks/useFits";
import { useInfiniteScroll } from "../../hooks/useInfiniteScroll";
import { useLikedFits } from "../../hooks/useLikedFits";
import { useMasonry } from "../../hooks/useMasonry";
import "./MyFits.css";
import { trackEvent } from "../../services/analytics";

const MyFits = () => {
  const { isLiked, toggleLike } = useLikedFits();
  const [searchParams] = useSearchParams();
  const { fits: allFits, loading, hasMore, loadMore } = useFits();
  const sentinelRef = useInfiniteScroll({ onEndReached: loadMore, hasMore, loading });

  // ?range=6w (from the dashboard) limits the list to that range; no range shows all fits
  const rangeKey = searchParams.get("range");
  const range = FIT_RANGES[rangeKey];
  const fits = range
    ? allFits.filter((fit) => fit.weeksAgo < range.weeks)
    : allFits;
  const gridRef = useMasonry({ itemCount: fits.length });

  return (
    <div className="my-fits-page">
      <Sidebar />

      <main className="fits-content">
        <header className="fits-header">
          <div>
            <h1>My Fits</h1>
            <p>Your looks, your story. A little more you, every day.</p>
          </div>

          <NavLink to="/upload" className="add-outfit-btn" onClick={() => trackEvent("add_outfit_clicked")}>
            <UploadCloudIcon size={16} /> &nbsp; Add outfit
          </NavLink>
        </header>

        {range && (
          <p className="fits-range-note">
            Showing fits from {range.label}. <NavLink to="/fits" onClick={() => trackEvent("show_all_fits_clicked")}>Show all</NavLink>
          </p>
        )}

        {fits.length === 0 && !loading && !hasMore ? (
          <p className="fits-range-note">No fits in this range yet.</p>
        ) : (
          <section className="fits-grid" ref={gridRef}>
            {fits.map((fit) => (
              <FitCard
                key={fit.id}
                fit={fit}
                liked={isLiked(fit.id)}
                onToggleLike={toggleLike}
              />
            ))}
          </section>
        )}

        {loading && (
          <Loader
            label={allFits.length === 0 ? "Loading your fits..." : "Loading more fits..."}
          />
        )}

        <div ref={sentinelRef} className="infinite-sentinel" aria-hidden="true" />
      </main>
    </div>
  );
};

export default MyFits;
