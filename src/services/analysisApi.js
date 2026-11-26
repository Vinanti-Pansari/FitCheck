// Sends an uploaded outfit to the FitCheck analysis API.
// The photo and voice note must already be uploaded, so the API receives their public URLs.

import config from "./config";
import { auth } from "./firebase";
import { AppError, createHttpError, DEFAULT_MESSAGE } from "./apiError";
import { loggedFetch } from "./logger";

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
    response = await loggedFetch("analyzeOutfit", config.analysisApiUrl, {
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
 * Asks the API for a readable URL to one outfit's photo.
 * The URL stored with the analysis is not readable directly (permission denied),
 * so the photo is always requested through this endpoint.
 */
export const getOutfitPhotoUrl = async ({ outfitId }) => {
  if (!auth?.currentUser) {
    throw new AppError("Please sign in to view this photo.", { code: "auth/no-user", status: 401 });
  }
  const idToken = await auth.currentUser.getIdToken();

  let response;
  try {
    response = await loggedFetch("getOutfitPhoto", `${config.outfitPhotoApiBaseUrl}/${encodeURIComponent(outfitId)}/photo`, {
      headers: { Authorization: `Bearer ${idToken}` },
    });
  } catch (networkError) {
    throw new AppError("Could not reach the server. Check your connection and try again.", {
      code: "network",
    });
  }

  // The endpoint can return the image bytes themselves. An <img> tag cannot send the
  // Bearer token, so the image is turned into a local blob URL here instead.
  if (response.ok && (response.headers.get("content-type") || "").startsWith("image/")) {
    const blob = await response.blob();
    return URL.createObjectURL(blob);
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

  // Find the first http(s) URL in the reply, whatever the key or nesting is
  const url = findUrl(data);
  if (!url) {
    console.warn("Outfit photo reply had no URL:", data);
    throw new AppError("This photo could not be found.", { code: "photo/no-url", status: response.status });
  }

  return url;
};

// Looks for a string that starts with http(s) in a reply, checking URL-like keys first
function findUrl(value, depth = 0) {
  if (depth > 4 || value == null) return "";
  if (typeof value === "string") return /^https?:\/\//.test(value) ? value : "";
  if (typeof value !== "object") return "";

  const keys = Object.keys(value);
  const urlKeys = keys.filter((key) => /url/i.test(key));
  for (const key of [...urlKeys, ...keys.filter((key) => !urlKeys.includes(key))]) {
    const found = findUrl(value[key], depth + 1);
    if (found) return found;
  }
  return "";
}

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
    response = await loggedFetch("getOutfitAnalysis", `${config.outfitAnalysisApiUrl}?${query.toString()}`, {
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
