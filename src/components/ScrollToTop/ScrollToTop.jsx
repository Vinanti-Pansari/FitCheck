import { useEffect } from "react";
import { useLocation } from "react-router-dom";

/**
 * Puts every new page at the top.
 *
 * Without this, React Router keeps the scroll position from the previous page,
 * so moving from a long list to a short page can start halfway down.
 * Render it once inside the Router. It draws nothing.
 */
const ScrollToTop = () => {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return null;
};

export default ScrollToTop;
