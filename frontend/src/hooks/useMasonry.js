// Masonry (Pinterest-style) layout for the outfit card grids.

import { useCallback, useEffect, useRef } from "react";

// Masonry layout for a CSS grid of cards.
// The grid is made of very short rows (rowHeight). Each card is measured and
// told how many of those rows to span, so cards keep their own photo height,
// every column gets filled, and no column is left empty.
// Put the returned ref on the grid element.
export const useMasonry = ({ itemCount = 0, rowHeight = 8, gap = 24 } = {}) => {
  const gridRef = useRef(null);
  const frameRef = useRef(0);

  const layout = useCallback(() => {
    const grid = gridRef.current;
    if (!grid) return;

    Array.from(grid.children).forEach((card) => {
      const height = card.getBoundingClientRect().height;
      if (!height) return;
      // The gap is added to the card so the spacing between rows stays even
      const span = `span ${Math.ceil((height + gap) / rowHeight)}`;
      // Only write when the span actually changes. Writing the same value
      // still counts as a resize and would wake the observer again.
      if (card.style.gridRowEnd !== span) card.style.gridRowEnd = span;
    });
  }, [gap, rowHeight]);

  // Measuring and writing inside a ResizeObserver callback makes the browser
  // report "ResizeObserver loop completed with undelivered notifications",
  // so the write waits for the next frame instead.
  const scheduleLayout = useCallback(() => {
    cancelAnimationFrame(frameRef.current);
    frameRef.current = requestAnimationFrame(layout);
  }, [layout]);

  useEffect(() => {
    const grid = gridRef.current;
    if (!grid) return undefined;

    layout();

    // Photos load one by one, so each card is measured again as its photo arrives
    const images = Array.from(grid.querySelectorAll("img"));
    images.forEach((image) => image.addEventListener("load", scheduleLayout));

    // Only the cards are watched. Watching the grid itself would loop, because
    // setting the spans is what changes the grid's height.
    const observer = new ResizeObserver(scheduleLayout);
    Array.from(grid.children).forEach((card) => observer.observe(card));

    window.addEventListener("resize", scheduleLayout);

    return () => {
      cancelAnimationFrame(frameRef.current);
      observer.disconnect();
      images.forEach((image) => image.removeEventListener("load", scheduleLayout));
      window.removeEventListener("resize", scheduleLayout);
    };
  }, [layout, scheduleLayout, itemCount]);

  return gridRef;
};
