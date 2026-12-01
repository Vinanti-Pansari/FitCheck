// Shared error handling for every call to the FitCheck API and Firebase.
// Each failure becomes an AppError with a short, friendly message that is safe to show.

export const DEFAULT_MESSAGE = "Something went wrong. Please try again.";

export class AppError extends Error {
  constructor(message, { code = "unknown", status = null, details = null } = {}) {
    super(message || DEFAULT_MESSAGE);
    this.name = "AppError";
    this.code = code;
    this.status = status;
    this.details = details;
  }
}

const STATUS_MESSAGES = {
  400: "Some of the information was not valid. Please check it and try again.",
  401: "Your session has expired. Please sign in again.",
  403: "You do not have permission to do that.",
  404: "We could not find what you were looking for.",
  408: "The request took too long. Please try again.",
  409: "That already exists. Please try something different.",
  413: "That file is too large. Please choose a smaller one.",
  415: "That file type is not supported.",
  422: "Some of the information was not valid. Please check it and try again.",
  429: "Too many requests. Please wait a moment and try again.",
};

// Friendly text for an HTTP status code
export const messageForStatus = (status) => {
  if (STATUS_MESSAGES[status]) return STATUS_MESSAGES[status];
  if (status >= 500) return "The server had a problem. Please try again in a moment.";
  return DEFAULT_MESSAGE;
};

/**
 * Builds an AppError from a failed HTTP response.
 * The server's own message is shown only for 4xx replies, because 5xx
 * replies can contain internal details that should not reach the page.
 */
export const createHttpError = ({ status, serverMessage, details = null }) => {
  const useServerMessage = status < 500 && typeof serverMessage === "string" && serverMessage.trim();
  return new AppError(useServerMessage ? serverMessage.trim() : messageForStatus(status), {
    code: `http/${status}`,
    status,
    details,
  });
};

/**
 * Turns any axios error into an AppError.
 * Timeouts, network failures, HTTP replies and anything else each get their own message.
 */
export const normalizeAxiosError = (error) => {
  if (error instanceof AppError) return error;

  if (error?.code === "ECONNABORTED" || error?.code === "ETIMEDOUT") {
    return new AppError("The request took too long. Please try again.", { code: "timeout" });
  }

  if (error?.response) {
    const data = error.response.data || {};
    return createHttpError({
      status: error.response.status,
      serverMessage: data.message || data.error,
      details: data,
    });
  }

  if (error?.request) {
    return new AppError("Could not reach the server. Check your connection and try again.", {
      code: "network",
    });
  }

  return new AppError(DEFAULT_MESSAGE, { code: "unknown" });
};

/**
 * Returns the message to show a visitor.
 * AppErrors carry a message that is safe to show. Any other error gets the fallback,
 * so raw technical text (stack traces, library messages) never appears on screen.
 */
export const getErrorMessage = (error, fallback = DEFAULT_MESSAGE) =>
  error instanceof AppError && error.message ? error.message : fallback;

// Friendly text for Firebase Storage upload errors
const STORAGE_MESSAGES = {
  "storage/unauthorized": "You do not have permission to upload this. Please sign in again.",
  "storage/unauthenticated": "Please sign in before uploading.",
  "storage/quota-exceeded": "Storage is full right now. Please try again later.",
  "storage/canceled": "The upload was cancelled.",
  "storage/retry-limit-exceeded": "The connection dropped during the upload. Please try again.",
  "storage/invalid-checksum": "The upload was damaged in transit. Please try again.",
};

// Friendly message for a failed Firebase Storage upload
export const getUploadErrorMessage = (error, fallback = DEFAULT_MESSAGE) => {
  const code = error?.code || "";
  if (STORAGE_MESSAGES[code]) return STORAGE_MESSAGES[code];
  if (code === "storage/network-request-failed") {
    return "Could not reach the server. Check your connection and try again.";
  }
  return fallback;
};
