// The signed-in user's profile: GET /profile reads it, PATCH /profile updates only the fields sent.
// The API requires the Firebase ID token, sent as a Bearer token.

import { ref, uploadBytes, getDownloadURL } from "firebase/storage";
import config from "./config";
import { auth, storage } from "./firebase";
import { AppError, createHttpError } from "./apiError";
import { loggedFetch, logStep } from "./logger";

const TIMEOUT_MS = 10000;

// Sends one request to the profile endpoint and resolves with the parsed JSON body
const profileRequest = async (options = {}) => {
  if (!auth?.currentUser) {
    throw new AppError("Please sign in to see your profile.", { code: "auth/no-user", status: 401 });
  }
  const idToken = await auth.currentUser.getIdToken();

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);

  const headers = { Authorization: `Bearer ${idToken}` };
  if (options.body) headers["Content-Type"] = "application/json";

  let response;
  try {
    response = await loggedFetch("profile", config.profileApiUrl, { ...options, headers, signal: controller.signal });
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
    // 401 and 500 send { error }, 400 and 404 send { message }
    throw createHttpError({
      status: response.status,
      serverMessage: data.message || data.error,
      details: data,
    });
  }

  return data;
};

/** Resolves with the profile: { uid, email, name, photoURL, styleGoal, aesthetics }. */
export const getProfile = async () => {
  const data = await profileRequest();
  return data.profile;
};

/**
 * Updates only the fields sent and resolves with the full updated profile.
 * Editable fields: name, styleGoal, aesthetics (array), photoURL.
 */
export const updateProfile = async (fields) => {
  const data = await profileRequest({ method: "PATCH", body: JSON.stringify(fields) });
  return data.profile;
};

/**
 * Uploads the photo to Firebase Storage and resolves with its download link.
 * The caller then saves that link with updateProfile({ photoURL }).
 */
export const uploadProfilePhoto = async (uid, file) => {
  if (!storage) {
    throw new AppError("Photo upload is not set up. Check the Firebase settings.", {
      code: "config/missing",
    });
  }
  return logStep(
    "storageUpload",
    async () => {
      const photoRef = ref(storage, `profile/${uid}.jpg`);
      await uploadBytes(photoRef, file, { contentType: file.type });
      return getDownloadURL(photoRef);
    },
    { kind: "profilePhoto", sizeBytes: file.size, fileType: file.type || "unknown" }
  );
};
