// Sends a Contact form message to the FitCheck backend (POST /sendMessage).
// The backend answers with { success, message, messageId } and HTTP 201 on success.

import config from "./config";
import { AppError, createHttpError, DEFAULT_MESSAGE } from "./apiError";
import { loggedFetch } from "./logger";

const TIMEOUT_MS = 10000;

/**
 * Sends the message and resolves with the backend's messageId.
 * Rejects with an AppError whose message is safe to show to the user.
 */
export const sendContactMessage = async ({ name, email, subject, message }) => {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);

  let response;
  try {
    response = await loggedFetch("sendMessage", config.contactApiUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, email, subject, message }),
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

  return data.messageId;
};
