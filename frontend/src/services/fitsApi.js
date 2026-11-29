// Loads the signed-in user's outfits for the My Fits and Favorites pages.
// The API answers with { outfits: [{ outfitId, category, occasion, outfitName, photoUrl, averageOutfitScore }], pagination }.

import config from "./config";
import { auth } from "./firebase";
import { AppError, createHttpError, DEFAULT_MESSAGE } from "./apiError";
import { loggedFetch } from "./logger";

const TIMEOUT_MS = 10000;

// Loads an outfit list from one endpoint and resolves with its outfits array.
// The API requires the signed-in user's Firebase ID token, sent as a Bearer token.
const fetchOutfitList = async (url, apiName) => {
  if (!auth?.currentUser) {
    throw new AppError("Please sign in to see your fits.", { code: "auth/no-user", status: 401 });
  }
  const idToken = await auth.currentUser.getIdToken();

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);

  let response;
  try {
    response = await loggedFetch(apiName, url, {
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

  if (!Array.isArray(data.outfits)) {
    throw new AppError(DEFAULT_MESSAGE, { code: "invalid-response", status: response.status });
  }

  // pagination is missing on endpoints that do not page; treat that as a single page
  return { outfits: data.outfits, pagination: data.pagination ?? null };
};

// Adds ?page=N to an endpoint URL
const withPage = (url, page) => `${url}?${new URLSearchParams({ page: String(page) })}`;

/**
 * Resolves with one page of the user's outfits (GET /getMyFitList?page=N).
 * Result: { outfits, pagination } where pagination has hasNextPage, page, totalPages, etc.
 */
export const getMyFitList = ({ page = 1 } = {}) =>
  fetchOutfitList(withPage(config.myFitListApiUrl, page), "getMyFitList");

/**
 * Resolves with one page of the user's favourite outfits in one category
 * (GET /getFavouriteList?page=N&category=All). category is "All" or a style such as "Casual".
 */
export const getFavouriteList = ({ page = 1, category = "All" } = {}) =>
  fetchOutfitList(
    `${config.favouriteListApiUrl}?${new URLSearchParams({ page: String(page), category })}`,
    "getFavouriteList"
  );

/**
 * Saves or removes one outfit from the user's favourites (PUT /saveFavourites).
 * Assumed request body: { outfitId, favourite }, where favourite is true to add and false to remove.
 * The API requires the signed-in user's Firebase ID token, sent as a Bearer token.
 */
export const saveFavourite = async ({ outfitId, favourite }) => {
  if (!auth?.currentUser) {
    throw new AppError("Please sign in to save favourites.", { code: "auth/no-user", status: 401 });
  }
  const idToken = await auth.currentUser.getIdToken();

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);

  let response;
  try {
    response = await loggedFetch("saveFavourites", config.saveFavouritesApiUrl, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${idToken}`,
      },
      body: JSON.stringify({ outfitId, favourite }),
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
};
