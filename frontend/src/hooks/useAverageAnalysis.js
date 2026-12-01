// Loads the average outfit scores shown on the Home dashboard.

import { useEffect, useState } from "react";
import { getAverageAnalysis } from "../services/averageAnalysisApi";
import { getErrorMessage } from "../services/apiError";

// Loads the dashboard averages once when the component mounts.
// summary is null until the API answers.
export const useAverageAnalysis = () => {
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let active = true;

    getAverageAnalysis()
      .then((data) => {
        if (active) setSummary(data);
      })
      .catch((err) => {
        if (active) setError(getErrorMessage(err, "We could not load your averages."));
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  return { summary, loading, error };
};

export default useAverageAnalysis;
