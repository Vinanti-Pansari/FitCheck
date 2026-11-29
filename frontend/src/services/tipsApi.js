// Loads the style tips for one outfit (GET /outfits/{outfitId}/style-tips).
// The success reply is { outfitId, tips: [string] }.

import config from "./config";
import { auth } from "./firebase";
import { AppError, createHttpError, DEFAULT_MESSAGE } from "./apiError";
import { loggedFetch } from "./logger";

// Tips can take a while to generate, so allow up to 2 minutes
const TIMEOUT_MS = 120000;

/**
 * Resolves with the list of tip strings for the outfit.
 * The API requires the signed-in user's Firebase ID token, sent as a Bearer token.
 */
export const getStyleTipsReply = async ({ outfitId }) => {
  if (!auth?.currentUser) {
    throw new AppError("Please sign in to see style tips.", { code: "auth/no-user", status: 401 });
  }
  const idToken = await auth.currentUser.getIdToken();

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);

  let response;
  try {
    response = await loggedFetch("getStyleTips", `${config.outfitPhotoApiBaseUrl}/${encodeURIComponent(outfitId)}/style-tips`, {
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

  if (!Array.isArray(data.tips)) {
    throw new AppError(DEFAULT_MESSAGE, { code: "invalid-response", status: response.status });
  }

  // The whole reply: tips, best_occasion and occasion_reason
  return data;
};

/** Resolves with just the tip strings. */
export const getStyleTips = async ({ outfitId }) => (await getStyleTipsReply({ outfitId })).tips;
