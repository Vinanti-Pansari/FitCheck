import { useEffect, useState } from "react";
import { getOutfitAnalysis } from "../services/analysisApi";

// Capitalises the first letter, e.g. "outfit1" -> "Outfit1"
const capitalize = (text = "") => (text ? text.charAt(0).toUpperCase() + text.slice(1) : "");

// Turns the API reply into the fields the Style Analysis page shows
const toAnalysisView = (raw) => {
  const outfit = raw.outfit || {};
  const media = raw.media || {};
  const analysis = raw.analysis || {};
  const scores = raw.scores || {};

  return {
    title: analysis.outfit_title || outfit.outfitName || "Your outfit",
    styleLabel: analysis.style_category || outfit.category || "",
    name: capitalize(outfit.outfitName),
    // Outfit facts shown as labelled tags
    facts: [
      { label: "Occasion", value: outfit.occasion },
      { label: "Category", value: outfit.category },
    ].filter((fact) => fact.value),
    imageUrl: media.PhotoUrl || "",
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
  const [raw, setRaw] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!userId || !outfitId) {
      setRaw(null);
      setLoading(false);
      setError(null);
      return;
    }

    // Ignore a reply that arrives after the user has moved to another outfit
    let cancelled = false;
    setLoading(true);
    setError(null);

    getOutfitAnalysis({ userId, outfitId })
      .then((result) => {
        if (!cancelled) setRaw(result);
      })
      .catch((err) => {
        if (cancelled) return;
        console.error("Load analysis error:", err);
        setRaw(null);
        setError(err.message || "Could not load this analysis. Please try again.");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [userId, outfitId]);

  return {
    view: raw ? toAnalysisView(raw) : null,
    loading,
    error,
  };
};

export default useOutfitAnalysis;
