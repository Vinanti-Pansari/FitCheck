import React from "react";
import Sidebar from "../../components/Sidebar";
import FitCard from "../../components/FitCard";
import Loader from "../../components/Loader";
import { useFits } from "../../hooks/useFits";
import { useInfiniteScroll } from "../../hooks/useInfiniteScroll";
import { useMasonry } from "../../hooks/useMasonry";
import "./Favorites.css";
import { trackEvent } from "../../services/analytics";
import { getFavouriteList, saveFavourite } from "../../services/fitsApi";
import { getErrorMessage } from "../../services/apiError";
import { AESTHETICS } from "../../data/aesthetics";

const Favorites = () => {
  // The selected filter is sent to the API as ?category= ("All" or a style)
  const [category, setCategory] = React.useState("All");
  const fetchFavourites = React.useCallback(
    ({ page }) => getFavouriteList({ page, category }),
    [category]
  );
  // The user's favourites come from the API; a new category reloads from page 1
  const { fits: favouriteFits, loading, error, hasMore, loadMore } = useFits({
    fetchList: fetchFavourites,
    resetKey: category,
  });
  // While there is an error, scrolling must not retry on its own (that would repeat the failing request). Use the Try again button.
  const sentinelRef = useInfiniteScroll({ onEndReached: loadMore, hasMore: hasMore && !error, loading });

  // Favourites removed on this page are hidden straight away, once the API has saved the change
  const [removedIds, setRemovedIds] = React.useState([]);
  const [favouriteError, setFavouriteError] = React.useState(null);
  const likedFits = favouriteFits.filter((fit) => !removedIds.includes(fit.id));
  const likedGridRef = useMasonry({ itemCount: likedFits.length });

  const handleUnlike = (id) => {
    setFavouriteError(null);
    saveFavourite({ outfitId: id, favourite: false })
      .then(() => setRemovedIds((previous) => [...previous, id]))
      .catch((err) =>
        setFavouriteError(getErrorMessage(err, "We could not remove that favourite. Please try again."))
      );
  };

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
          {["All", ...AESTHETICS].map((style) => (
            <button
              key={style}
              type="button"
              className={category === style ? "filter-btn active" : "filter-btn"}
              aria-pressed={category === style}
              onClick={() => {
                setCategory(style);
                trackEvent("favorites_filter_clicked", { filter: style });
              }}
            >
              {style}
            </button>
          ))}
          <button className="filter-btn" onClick={() => trackEvent("favorites_filter_clicked", { filter: "Saved" })}>Saved ({likedFits.length})</button>
        </div>



        <section className="liked-fits-section">
          <h2 className="liked-title">Your liked fits</h2>

          {favouriteError && (
            <p className="fits-range-note" role="alert">{favouriteError}</p>
          )}

          {error && (
            <p className="fits-range-note" role="alert">
              {error}{" "}
              <button type="button" onClick={loadMore}>Try again</button>
            </p>
          )}

          {loading && favouriteFits.length === 0 ? (
            <Loader label="Loading your liked fits..." />
          ) : likedFits.length === 0 && !error ? (
            <p className="liked-empty">
              Tap the heart on a fit in My Fits to save it here.
            </p>
          ) : (
            <section className="fits-grid" ref={likedGridRef}>
              {likedFits.map((fit) => (
                <FitCard
                  key={fit.id}
                  fit={fit}
                  liked
                  onToggleLike={handleUnlike}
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
