// Sends an uploaded outfit to the FitCheck analysis API.
// The photo and voice note must already be uploaded, so the API receives their public URLs.

import config from "./config";
import { auth } from "./firebase";
import { AppError, createHttpError, DEFAULT_MESSAGE } from "./apiError";

// Analysis takes longer than a normal request, so it gets a longer timeout
const TIMEOUT_MS = 60000;

/**
 * Runs the analysis and resolves with the outfitId the API returns.
 * The voice note is optional and is left out of the request when there is none.
 * The API requires the signed-in user's Firebase ID token, sent as a Bearer token.
 */
export const analyzeOutfit = async ({ imageUrl, audioUrl, outfitName, occasion, category }) => {
  const body = { image: imageUrl, outfitName, occasion, category };
  if (audioUrl) body.audio = audioUrl;

  if (!auth?.currentUser) {
    throw new AppError("Please sign in to analyze an outfit.", { code: "auth/no-user", status: 401 });
  }
  const idToken = await auth.currentUser.getIdToken();

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);

  let response;
  try {
    response = await fetch(config.analysisApiUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${idToken}`,
      },
      body: JSON.stringify(body),
      signal: controller.signal,
    });
  } catch (networkError) {
    if (networkError.name === "AbortError") {
      throw new AppError("The analysis took too long. Please try again.", { code: "timeout" });
    }
    throw new AppError("Could not reach the server. Check your connection and try again.", {
      code: "network",
    });
  } finally {
    clearTimeout(timer);
  }

  let data = {};
  try {
    data = await response.json();
  } catch (parseError) {
    // Non-JSON reply: the status code decides the message below
  }

  if (!response.ok) {
    throw createHttpError({
      status: response.status,
      serverMessage: data.message || data.error,
      details: data,
    });
  }

  if (data.status !== "success" || !data.outfitId) {
    throw new AppError(DEFAULT_MESSAGE, { code: "invalid-response", status: response.status });
  }

  return data.outfitId;
};

/**
 * Loads the saved analysis for one outfit.
 * userId and outfitId go in the query string, as the API expects.
 * The API requires the signed-in user's Firebase ID token, sent as a Bearer token.
 */
export const getOutfitAnalysis = async ({ userId, outfitId }) => {
  if (!auth?.currentUser) {
    throw new AppError("Please sign in to view this analysis.", { code: "auth/no-user", status: 401 });
  }
  const idToken = await auth.currentUser.getIdToken();

  const query = new URLSearchParams({ userId, outfitId });

  let response;
  try {
    response = await fetch(`${config.outfitAnalysisApiUrl}?${query.toString()}`, {
      headers: { Authorization: `Bearer ${idToken}` },
    });
  } catch (networkError) {
    throw new AppError("Could not reach the server. Check your connection and try again.", {
      code: "network",
    });
  }

  let data = {};
  try {
    data = await response.json();
  } catch (parseError) {
    // Non-JSON reply: the status code decides the message below
  }

  if (!response.ok) {
    throw createHttpError({
      status: response.status,
      serverMessage: data.message || data.error,
      details: data,
    });
  }

  return data;
};
