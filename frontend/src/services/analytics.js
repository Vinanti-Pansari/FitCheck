// Google Analytics (GA4) setup for the browser.
// Only sends data when REACT_APP_GA_MEASUREMENT_ID is set.
// Requires: npm install react-ga4

import ReactGA from "react-ga4";
import config from "./config";
import { logToCloud, LOG_LEVELS } from "./logger";

let initialized = false;

// Starts GA4 once, only when the Measurement ID is set
export const initAnalytics = () => {
  const measurementId = config.googleAnalyticsId;
  if (!measurementId || initialized) return;

  try {
    ReactGA.initialize(measurementId);
    initialized = true;
  } catch (err) {
    console.error("Analytics could not start:", err);
  }
};

// Sends one custom event to GA4, and the same event to Cloud Logging.
// Never throws, so tracking can't break the page.
export const trackEvent = (name, params = {}) => {
  // Cloud Logging gets every event, even when GA4 is not set up
  logToCloud(LOG_LEVELS.INFO, name, params);

  if (!initialized) return;

  try {
    ReactGA.event(name, params);
  } catch (err) {
    console.error("Analytics event failed:", err);
  }
};

// Friendly screen names so the GA4 reports are easy to read
const screenNames = {
  "/": "Welcome",
  "/about": "About",
  "/contact": "Contact",
  "/signin": "Sign In",
  "/signup": "Sign Up",
  "/home": "Home",
  "/upload": "Upload Outfit",
  "/fits": "My Fits",
  "/analysis": "Style Analysis",
  "/tips": "Weekly Tips",
  "/favorites": "Favorites",
  "/profile": "Profile",
  "/app": "App",
};

// Counts one screen view. Called on every route change.
export const trackPageView = (pathname) => {
  if (!initialized) return;

  try {
    ReactGA.send({
      hitType: "pageview",
      page: pathname,
      title: screenNames[pathname] || pathname,
    });
  } catch (err) {
    console.error("Analytics page view failed:", err);
  }
};

// Short, readable name for an element: its data-track label, its aria-label,
// or its visible text. Typed input is never read, so no personal text is sent.
const describeElement = (el) => {
  const label =
    el.getAttribute("data-track") ||
    el.getAttribute("aria-label") ||
    el.textContent ||
    "";
  return label.replace(/\s+/g, " ").trim().slice(0, 60) || el.tagName.toLowerCase();
};

// Records every button, link and checkbox click on every screen as "ui_click"
// Records every form submit as "ui_form_submit" and every dropdown change as "ui_select_change"
// Records every file chosen as "ui_file_selected"
let interactionsTracked = false;

// Sends every click, form submit, dropdown change and file choice to GA4
export const installInteractionTracking = () => {
  if (interactionsTracked) return;
  interactionsTracked = true;

  document.addEventListener(
    "click",
    (event) => {
      const el = event.target.closest?.(
        'button, a, [role="button"], input[type="checkbox"], input[type="radio"]'
      );
      if (!el) return;
      trackEvent("ui_click", {
        element: describeElement(el),
        element_type: el.tagName.toLowerCase(),
        screen: window.location.pathname,
      });
    },
    true
  );

  document.addEventListener(
    "submit",
    (event) => {
      const form = event.target;
      trackEvent("ui_form_submit", {
        form: form.getAttribute?.("data-track") || form.id || "form",
        screen: window.location.pathname,
      });
    },
    true
  );

  document.addEventListener(
    "change",
    (event) => {
      const el = event.target;
      if (el.tagName === "SELECT") {
        trackEvent("ui_select_change", {
          element: el.id || el.getAttribute("data-track") || "select",
          value: el.value,
          screen: window.location.pathname,
        });
      } else if (el.tagName === "INPUT" && el.type === "file") {
        trackEvent("ui_file_selected", {
          element: el.id || "file",
          file_type: el.files?.[0]?.type || "unknown",
          screen: window.location.pathname,
        });
      }
    },
    true
  );
};

export default { initAnalytics, trackEvent, trackPageView, installInteractionTracking };
