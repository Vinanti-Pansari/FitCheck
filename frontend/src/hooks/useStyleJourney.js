// Loads the weekly Style Journey scores for the Home dashboard graph.

import { useCallback, useEffect, useState } from "react";
import { getStyleJourney } from "../services/styleJourneyApi";
import { getErrorMessage } from "../services/apiError";

// Loads the six weeks of the Style Journey once. weeks is [] until the API answers.
export const useStyleJourney = () => {
  const [weeks, setWeeks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError(null);

    getStyleJourney()
      .then((data) => {
        if (active) setWeeks(data);
      })
      .catch((err) => {
        if (active) setError(getErrorMessage(err, "We could not load your style journey."));
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [attempt]);

  const reload = useCallback(() => setAttempt((count) => count + 1), []);

  return { weeks, loading, error, reload };
};

export default useStyleJourney;
