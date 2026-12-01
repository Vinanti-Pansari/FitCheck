// Loads one outfit's Style Analysis and its photo for the Style Analysis page.

import { useEffect, useState } from "react";
import { getOutfitAnalysis, getOutfitPhotoUrl } from "../services/analysisApi";

// Capitalises the first letter, e.g. "outfit1" -> "Outfit1"
const capitalize = (text = "") => (text ? text.charAt(0).toUpperCase() + text.slice(1) : "");

// Turns the API reply into the fields the Style Analysis page shows
const toAnalysisView = (raw, photoUrl) => {
  const outfit = raw.outfit || {};
  const analysis = raw.analysis || {};
  const scores = raw.scores || {};

  return {
    title: analysis.outfit_title || outfit.outfitName || "Your outfit",
    styleLabel: analysis.style_category || outfit.category || "",
    name: capitalize(outfit.outfitName),
    // Outfit facts shown as labelled tags
    facts: [
      { label: "Occasion", value: outfit.occasion },
      { label: "Style", value: outfit.category },
    ].filter((fact) => fact.value),
    // Comes from the /photo endpoint; the URL inside the analysis is not readable
    imageUrl: photoUrl || "",
    score: analysis.overall_score ?? 0,
    summary: analysis.summary || outfit.analysis?.summary || "",
    note: analysis.color_description || "",
    colors: analysis.primary_colors || outfit.analysis?.colorPalette || [],
    strengths: analysis.strengths || outfit.analysis?.strengths || [],
    nextDirection: analysis.next_direction || outfit.analysis?.suggestions?.[0] || "",
    details: [
      { label: "Color harmony", value: scores.color_harmony_score ?? 0 },
      { label: "Style matching", value: scores.style_matching_score ?? 0 },
      { label: "Balance & layering", value: scores.balance_layering_score ?? 0 },
      { label: "Accessories", value: scores.accessories_score ?? 0 },
    ],
  };
};

/**
 * Loads the saved analysis for one outfit.
 * Waits until both the user id and the outfit id are known.
 */
export const useOutfitAnalysis = ({ userId, outfitId }) => {
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!userId || !outfitId) {
      setResult(null);
      setLoading(false);
      setError(null);
      return;
    }

    // Ignore a reply that arrives after the user has moved to another outfit
    let cancelled = false;
    setLoading(true);
    setError(null);
    setResult(null);

    // The analysis and the photo URL load together; the page waits for both
    // A photo failure only leaves the placeholder; it does not hide the analysis
    Promise.all([
      getOutfitAnalysis({ userId, outfitId }),
      getOutfitPhotoUrl({ outfitId }).catch((photoErr) => {
        console.error("Load outfit photo error:", photoErr);
        return "";
      }),
    ])
      .then(([analysis, photoUrl]) => {
        if (!cancelled) setResult({ analysis, photoUrl });
      })
      .catch((err) => {
        if (cancelled) return;
        console.error("Load analysis error:", err);
        setError(err.message || "Could not load this analysis. Please try again.");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [userId, outfitId]);

  // Free the local image URL when it is replaced or the page unmounts
  useEffect(() => {
    const photoUrl = result?.photoUrl;
    return () => {
      if (photoUrl?.startsWith("blob:")) URL.revokeObjectURL(photoUrl);
    };
  }, [result]);

  return {
    view: result ? toAnalysisView(result.analysis, result.photoUrl) : null,
    loading,
    error,
  };
};

export default useOutfitAnalysis;
