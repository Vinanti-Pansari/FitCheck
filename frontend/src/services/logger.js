// Frontend logging for Google Cloud Logging.
// React can't write to Cloud Logging directly (that would put Google Cloud credentials in the browser),
// so each entry is sent to the backend route POST /api/log-frontend, which writes it to Cloud Logging.
// Entry shape: { level, event, details, url, timestamp }

import config from "./config";

// Cloud Logging severities used by the app
export const LOG_LEVELS = { INFO: "INFO", WARNING: "WARNING", ERROR: "ERROR" };

const isDevelopment = process.env.NODE_ENV !== "production";

// Sends one log entry to the backend. Never throws, so logging can't break a page.
export const logToCloud = (level, event, details = {}) => {
  const entry = {
    level,
    event,
    details,
    url: window.location.pathname,
    timestamp: new Date().toISOString(),
  };

  // During development the same entry is also printed in the browser console
  if (isDevelopment) console.info("[frontend-log]", entry);

  if (!config.frontendLogApiUrl) return;
  try {
    // keepalive lets the entry finish sending even if the user leaves the page
    fetch(config.frontendLogApiUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(entry),
      keepalive: true,
    }).catch((err) => console.warn("Frontend log not sent:", err.message));
  } catch (err) {
    console.warn("Frontend log not sent:", err.message);
  }
};

// fetch() that also logs the call: which API, the HTTP status and how long it took.
// The event name carries the API name, for example "signIn_success" or "getStyleJourney_failure".
// Only the API name is logged, never the full URL or headers (they can hold signed links or tokens).
export const loggedFetch = async (api, url, options = {}) => {
  const method = (options.method || "GET").toUpperCase();
  const started = performance.now();

  try {
    const response = await fetch(url, options);
    const durationMs = Math.round(performance.now() - started);

    if (response.ok) {
      logToCloud(LOG_LEVELS.INFO, `${api}_success`, { api, method, status: response.status, durationMs });
    } else {
      logToCloud(response.status >= 500 ? LOG_LEVELS.ERROR : LOG_LEVELS.WARNING, `${api}_failure`, {
        api,
        method,
        status: response.status,
        durationMs,
        message: response.statusText || "Request failed",
      });
    }
    return response;
  } catch (err) {
    logToCloud(LOG_LEVELS.ERROR, `${api}_failure`, {
      api,
      method,
      status: 0,
      durationMs: Math.round(performance.now() - started),
      message: err.name === "AbortError" ? "Request timed out" : "Network error (server unreachable or blocked)",
    });
    throw err;
  }
};

// Runs one step that is not a fetch (a Firebase call, the Google popup) and logs how it went:
// "<name>_success" with the time taken, or "<name>_failure" with the error code. The error is passed on.
export const logStep = async (name, task, details = {}) => {
  const started = performance.now();
  try {
    const result = await task();
    logToCloud(LOG_LEVELS.INFO, `${name}_success`, {
      ...details,
      durationMs: Math.round(performance.now() - started),
    });
    return result;
  } catch (err) {
    logToCloud(LOG_LEVELS.ERROR, `${name}_failure`, {
      ...details,
      durationMs: Math.round(performance.now() - started),
      message: err?.code || err?.message || "Unknown error",
    });
    throw err;
  }
};

// Logs errors that nothing else caught: script errors and failed promises
let errorLoggingInstalled = false;

// Sends uncaught errors and failed promises to Cloud Logging
export const installErrorLogging = () => {
  if (errorLoggingInstalled) return;
  errorLoggingInstalled = true;

  window.addEventListener("error", (event) => {
    logToCloud(LOG_LEVELS.ERROR, "unhandled_error", {
      message: event.message,
      source: event.filename,
      line: event.lineno,
      column: event.colno,
    });
  });

  window.addEventListener("unhandledrejection", (event) => {
    const reason = event.reason;
    logToCloud(LOG_LEVELS.ERROR, "unhandled_promise_rejection", {
      message: reason?.message || String(reason),
    });
  });
};
