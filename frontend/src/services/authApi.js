// Calls the FitCheck backend for sign up and sign in.
// The backend answers with { success, message, user }. It does not return a token,
// so the browser session is started separately with Firebase (see useAccountAuth).

import config from "./config";
import { AppError, createHttpError, DEFAULT_MESSAGE } from "./apiError";
import { loggedFetch } from "./logger";

const TIMEOUT_MS = 10000;

// POSTs JSON to the backend with a timeout and logs the call
const postJson = async (path, body, apiName) => {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);

  let response;
  try {
    response = await loggedFetch(apiName, `${config.authApiBaseUrl}${path}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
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

  if (!response.ok || data.success === false) {
    throw createHttpError({
      status: response.status,
      serverMessage: data.message,
      details: data,
    });
  }

  if (!data.success) {
    throw new AppError(DEFAULT_MESSAGE, { code: "invalid-response", status: response.status });
  }

  return data;
};

// Creates an account on the backend
export const signUpWithApi = ({ fullName, email, password, styleInterests }) =>
  postJson("/auth/signup", { email, password, fullName, styleInterests }, "signUp");

// Checks email and password on the backend
export const signInWithApi = ({ email, password }) =>
  postJson("/auth/signin", { email, password }, "signIn");
