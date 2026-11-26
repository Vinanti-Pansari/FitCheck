// Loads the dashboard averages for the signed-in user (GET /getAverageAnalysis).
// The reply is { uploadedOutfitsCount, averageOverallScore, savedInspirationsCount,
// averageFitScore, averageStyleCriteriaScores: { colorHarmony, styleMatching, balanceLayering, accessories } }.

import config from "./config";
import { auth } from "./firebase";
import { AppError, createHttpError, DEFAULT_MESSAGE } from "./apiError";
import { loggedFetch } from "./logger";

const TIMEOUT_MS = 10000;

/**
 * Resolves with the user's average analysis numbers.
 * The API requires the signed-in user's Firebase ID token, sent as a Bearer token.
 */
export const getAverageAnalysis = async () => {
  if (!auth?.currentUser) {
    throw new AppError("Please sign in to see your averages.", { code: "auth/no-user", status: 401 });
  }
  const idToken = await auth.currentUser.getIdToken();

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);

  let response;
  try {
    response = await loggedFetch("getAverageAnalysis", config.averageAnalysisApiUrl, {
      headers: { Authorization: `Bearer ${idToken}` },
      signal: controller.signal,
    });
  } catch (networkError) {
    if (networkError.name === "AbortError") {
      throw new AppError("The request took too long. Please try again.", { code: "timeout" });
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

  if (typeof data.uploadedOutfitsCount !== "number") {
    throw new AppError(DEFAULT_MESSAGE, { code: "invalid-response", status: response.status });
  }

  return data;
};
