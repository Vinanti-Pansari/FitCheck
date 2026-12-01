// Google Photos Picker API
// The user picks photos on Google's own page; this app never browses their library.
// Docs: https://developers.google.com/photos/picker
import config from "./config";
import { loggedFetch } from "./logger";

const API_BASE = "https://photospicker.googleapis.com/v1";

// Google Identity Services: gives us an access token without a popup
// once the user has granted permission the first time.
const GIS_SRC = "https://accounts.google.com/gsi/client";

// Read-only access to the items the user picks, plus session management
const PICKER_SCOPE = "https://www.googleapis.com/auth/photospicker.mediaitems.readonly";

// Turns a duration like "3.5s" into milliseconds
export const durationToMs = (value, fallback = 3000) => {
  const seconds = parseFloat(String(value || "").replace("s", ""));
  return Number.isFinite(seconds) ? seconds * 1000 : fallback;
};

// Calls the Google Photos Picker API with the user's token
const request = async (path, { token, method = "GET", body } = {}) => {
  const response = await loggedFetch("googlePhotosApi", `${API_BASE}${path}`, {
    method,
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: body ? JSON.stringify(body) : undefined,
  });

  if (!response.ok) {
    const detail = await response.text();
    const error = new Error(`Google Photos request failed (${response.status}).`);
    error.status = response.status;
    error.detail = detail;
    throw error;
  }

  return response.json();
};

// Loads Google's script once, on first use
const loadGoogleScript = () =>
  new Promise((resolve, reject) => {
    if (window.google && window.google.accounts && window.google.accounts.oauth2) {
      resolve();
      return;
    }

    const existing = document.querySelector(`script[src="${GIS_SRC}"]`);
    const script = existing || document.createElement("script");

    script.addEventListener("load", () => resolve());
    script.addEventListener("error", () => reject(new Error("Could not load Google's script.")));

    if (!existing) {
      script.src = GIS_SRC;
      script.async = true;
      script.defer = true;
      document.head.appendChild(script);
    }
  });

let tokenClient = null;
let cachedToken = null;

// Creates the Google sign-in token client once and reuses it
const getTokenClient = () => {
  if (!tokenClient) {
    tokenClient = window.google.accounts.oauth2.initTokenClient({
      client_id: config.googleClientId,
      scope: PICKER_SCOPE,
      callback: () => {},
    });
  }
  return tokenClient;
};

// Throws the cached token away, for example after Google rejects it
export const clearPickerToken = () => {
  cachedToken = null;
};

/**
 * Returns an access token for the Picker API.
 *
 * With interactive: false Google answers silently when permission was granted
 * before, so no window appears. With interactive: true it shows the account
 * chooser, which is what we fall back to the first time.
 */
export const requestPickerToken = ({ interactive = false } = {}) => {
  if (!config.googleClientId) {
    const error = new Error("REACT_APP_GOOGLE_CLIENT_ID is missing from .env.");
    error.code = "config/missing-client-id";
    return Promise.reject(error);
  }

  // A token lasts about an hour; stop a minute early to be safe
  if (cachedToken && cachedToken.expiresAt > Date.now() + 60000) {
    return Promise.resolve(cachedToken.value);
  }

  return loadGoogleScript().then(
    () =>
      new Promise((resolve, reject) => {
        const client = getTokenClient();

        client.callback = (response) => {
          if (response.error) {
            const error = new Error(response.error_description || response.error);
            error.code = `gis/${response.error}`;
            reject(error);
            return;
          }

          const lifetimeMs = (Number(response.expires_in) || 3600) * 1000;
          cachedToken = {
            value: response.access_token,
            expiresAt: Date.now() + lifetimeMs,
          };
          resolve(response.access_token);
        };

        client.error_callback = (err) => {
          const error = new Error(err.message || "Google sign-in was closed.");
          error.code = `gis/${err.type || "error"}`;
          reject(error);
        };

        // An empty prompt means "do not ask unless you have to"
        client.requestAccessToken({ prompt: interactive ? "select_account" : "" });
      })
  );
};

// Starts a picking session. The response holds the pickerUri the user opens.
export const createSession = (token) => request("/sessions", { token, method: "POST", body: {} });

// Tells us whether the user has finished picking (mediaItemsSet)
export const getSession = (token, sessionId) => request(`/sessions/${sessionId}`, { token });

// Lists what the user picked in this session
export const listPickedItems = (token, sessionId) =>
  request(`/mediaItems?sessionId=${encodeURIComponent(sessionId)}&pageSize=100`, { token });

// Frees the session once we are done with it
export const deleteSession = (token, sessionId) =>
  request(`/sessions/${sessionId}`, { token, method: "DELETE" }).catch(() => null);

// Downloads a picked photo and returns it as a File, so the rest of the
// upload flow can treat it exactly like a file chosen from the device.
// The baseUrl needs a download parameter and an Authorization header,
// and it stops working about an hour after it is issued.
export const downloadPickedPhoto = async (token, item) => {
  const mediaFile = item.mediaFile || {};

  if (!mediaFile.baseUrl) {
    throw new Error("That item has no downloadable photo.");
  }

  let response;
  try {
    response = await loggedFetch("googlePhotosDownload", `${mediaFile.baseUrl}=d`, {
      headers: { Authorization: `Bearer ${token}` },
    });
  } catch (networkError) {
    // The browser blocks this request on some setups. The backend can download
    // the same baseUrl with the same token and store it in Firebase Storage.
    const error = new Error("The browser could not download the photo from Google.");
    error.code = "picker/download-blocked";
    throw error;
  }

  if (!response.ok) {
    throw new Error(`Could not download the photo (${response.status}).`);
  }

  const blob = await response.blob();
  const name = mediaFile.filename || "google-photo.jpg";

  return new File([blob], name, { type: blob.type || mediaFile.mimeType || "image/jpeg" });
};
