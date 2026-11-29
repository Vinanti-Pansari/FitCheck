// Loads the Style Journey for the signed-in user (GET /getStyleJourney).
// The reply is { weeks: [{ week, startDate, endDate, averageOutfitScore, outfits: [...] }] },
// oldest week first. averageOutfitScore is null in weeks with no scored outfits.

import config from "./config";
import { auth } from "./firebase";
import { AppError, createHttpError, DEFAULT_MESSAGE } from "./apiError";
import { loggedFetch } from "./logger";

const TIMEOUT_MS = 10000;

/**
 * Resolves with the list of weeks. The API requires the Firebase ID token, sent as a Bearer token.
 */
export const getStyleJourney = async () => {
  if (!auth?.currentUser) {
    throw new AppError("Please sign in to see your style journey.", { code: "auth/no-user", status: 401 });
  }
  const idToken = await auth.currentUser.getIdToken();

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);

  let response;
  try {
    response = await loggedFetch("getStyleJourney", config.styleJourneyApiUrl, {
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

  if (!Array.isArray(data.weeks)) {
    throw new AppError(DEFAULT_MESSAGE, { code: "invalid-response", status: response.status });
  }

  return data.weeks;
};
