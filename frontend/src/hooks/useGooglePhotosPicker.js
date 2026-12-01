// Lets the user pick one photo from Google Photos with the Google Photos Picker API.
// Handles sign-in, the picker window, waiting for the choice and downloading the photo.

import { useCallback, useEffect, useRef, useState } from "react";
import {
  clearPickerToken,
  createSession,
  deleteSession,
  downloadPickedPhoto,
  durationToMs,
  getSession,
  listPickedItems,
  requestPickerToken,
} from "../services/googlePhotos";

// Quiet errors: the user closed a popup on purpose
const QUIET_CODES = [
  "auth/popup-closed-by-user",
  "auth/cancelled-popup-request",
  "gis/popup_closed",
  "gis/user_cancel",
];

// Pulls the human-readable reason out of a Google API error body
const googleMessage = (err) => {
  try {
    const body = JSON.parse(err.detail);
    return (body.error && body.error.message) || "";
  } catch (parseError) {
    return "";
  }
};

// Turns a Google sign-in or Picker error into a clear message
const friendlyError = (err) => {
  if (err.code === "config/missing-client-id") {
    return "Add REACT_APP_GOOGLE_CLIENT_ID to .env and restart the app.";
  }
  if (err.code === "gis/popup_failed_to_open") {
    return "Your browser blocked the Google window. Allow pop-ups for this site and try again.";
  }
  if (err.code === "picker/download-blocked") {
    return "The photo was picked, but the browser could not download it. The backend needs to fetch it instead.";
  }
  if (err.code === "auth/popup-blocked") {
    return "Your browser blocked the Google window. Allow pop-ups for this site and try again.";
  }
  if (err.code === "auth/unauthorized-domain") {
    return "This address is not in the Firebase authorized domains list yet.";
  }

  const detail = googleMessage(err);

  if (detail.includes("must have a Google Photos account")) {
    return "That Google account has no Google Photos. Try again and pick a personal Google account.";
  }

  if (err.status === 401) {
    return `Google rejected the sign-in token. ${detail}`.trim();
  }
  if (err.status === 403) {
    return `Google refused the request. Enable the Photos Picker API and add the picker scope. ${detail}`.trim();
  }
  if (err.status) {
    return `Google Photos error ${err.status}. ${detail}`.trim();
  }

  return `Could not import from Google Photos. ${err.message || ""}`.trim();
};

/**
 * Runs the Google Photos picker flow.
 *
 * Usage: const picker = useGooglePhotosPicker({ onPhoto: (file) => setPhoto(file) });
 *
 * The flow is: ask permission -> create a session -> the user opens pickerUri
 * and picks a photo -> we poll the session -> we download what they picked.
 */
export const useGooglePhotosPicker = ({ onPhoto } = {}) => {
  // idle | connecting | waiting | importing
  const [status, setStatus] = useState("idle");
  const [pickerUri, setPickerUri] = useState(null);
  const [error, setError] = useState("");

  const tokenRef = useRef(null);
  const sessionRef = useRef(null);
  const stoppedRef = useRef(false);

  // Stop polling if the page closes mid-flow
  useEffect(() => () => {
    stoppedRef.current = true;
  }, []);

  const reset = useCallback(() => {
    stoppedRef.current = true;
    sessionRef.current = null;
    setPickerUri(null);
    setStatus("idle");
    setError("");
  }, []);

  // Checks the session every pollInterval until the user has picked something.
  // Also stops when the user closes the Google tab without picking.
  const waitForPick = useCallback(async (token, session, tab) => {
    let waitMs = durationToMs(session.pollingConfig && session.pollingConfig.pollInterval);
    let remainingMs = durationToMs(session.pollingConfig && session.pollingConfig.timeoutIn, 5 * 60 * 1000);

    while (!stoppedRef.current && remainingMs > 0) {
      await new Promise((resolve) => setTimeout(resolve, waitMs));
      if (stoppedRef.current) return null;

      const current = await getSession(token, session.id);
      if (current.mediaItemsSet) return current;

      if (tab && tab.closed) {
        // The tab also closes itself right after a successful pick, so give
        // the server one more moment before treating this as a cancel.
        await new Promise((resolve) => setTimeout(resolve, waitMs));
        if (stoppedRef.current) return null;

        const last = await getSession(token, session.id);
        return last.mediaItemsSet ? last : null;
      }

      if (current.pollingConfig) {
        waitMs = durationToMs(current.pollingConfig.pollInterval, waitMs);
        remainingMs = durationToMs(current.pollingConfig.timeoutIn, remainingMs - waitMs);
      } else {
        remainingMs -= waitMs;
      }
    }

    return null;
  }, []);

  const start = useCallback(async () => {
    stoppedRef.current = false;
    setError("");
    setPickerUri(null);
    setStatus("connecting");

    // Opened before any await, so the browser counts it as part of the click
    // and does not block it. We point it at Google once the session exists.
    const tab = window.open("", "_blank");

    try {
      // Try silently first; only show the account chooser when Google needs it
      let token = tokenRef.current;
      if (!token) {
        try {
          token = await requestPickerToken({ interactive: false });
        } catch (silentError) {
          token = await requestPickerToken({ interactive: true });
        }
      }
      tokenRef.current = token;

      const session = await createSession(token);
      sessionRef.current = session.id;

      // /autoclose closes the Google tab once the user is done picking
      const uri = `${session.pickerUri}/autoclose`;

      if (tab && !tab.closed) {
        tab.location.href = uri;
      } else {
        // The browser blocked the tab, so offer a link the user can click
        setPickerUri(uri);
      }

      setStatus("waiting");

      const finished = await waitForPick(token, session, tab);
      if (!finished || stoppedRef.current) {
        setStatus("idle");
        setPickerUri(null);
        return;
      }

      setPickerUri(null);

      setStatus("importing");

      const picked = await listPickedItems(token, session.id);
      const items = picked.mediaItems || [];

      if (items.length === 0) {
        setError("No photo was picked.");
        setStatus("idle");
        setPickerUri(null);
        return;
      }

      const file = await downloadPickedPhoto(token, items[0]);
      if (onPhoto) onPhoto(file);

      deleteSession(token, session.id);
      setPickerUri(null);
      setStatus("idle");
    } catch (err) {
      if (tab && !tab.closed) tab.close();

      // A rejected token is worth asking for again next time
      if (err.status === 401) {
        tokenRef.current = null;
        clearPickerToken();
      }

      if (!QUIET_CODES.includes(err.code)) {
        // The full error helps when the short message is not enough
        console.error("[Google Photos]", err.code || err.status, err.message, err.detail || "");
        setError(friendlyError(err));
      }
      setPickerUri(null);
      setStatus("idle");
    }
  }, [onPhoto, waitForPick]);

  return {
    start,
    cancel: reset,
    status,
    pickerUri,
    error,
    busy: status !== "idle",
  };
};
