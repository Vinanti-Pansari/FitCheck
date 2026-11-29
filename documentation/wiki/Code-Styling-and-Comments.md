# Code Styling and Comments

## Naming (camelCase)

| What | Style | Examples |
|---|---|---|
| Variables and functions | camelCase | `selectedRange`, `journeyPoints`, `handleAvatarChange`, `getStyleJourney` |
| React components and their files | PascalCase | `UploadOutfit.jsx`, `JourneyGraph`, `FitCard` |
| Hooks | camelCase starting with `use` | `useFits`, `useStyleJourney`, `usePhotoUpload` |
| Constants | UPPER_SNAKE_CASE | `SESSION_TIMEOUT_MS`, `TIMEOUT_MS`, `AESTHETICS` |
| Service files | camelCase | `fitsApi.js`, `profileApi.js`, `outfitStorage.js` |
| CSS classes | kebab-case | `hd-empty`, `look-hero`, `filter-btn` |
| Logged event names | snake_case, as GA4 requires | `photo_selected`, `outfit_saved` |

## Folder structure

Code is split by job: `pages/` (one folder per screen), `components/` (reusable UI), `hooks/` (reusable logic), `services/` (every call to the backend, Firebase and Google), `context/` and `redux/` (app state), `data/` (shared lists).

## Comments

Files start with a comment saying what they do, and functions, hooks and non-obvious blocks have comments explaining what they do and why.

> **TODO:** before submitting, check that every file has a header comment; the professor expects comments throughout.

**File header** (`services/logger.js`):

```js
// Frontend logging for Google Cloud Logging.
// React can't write to Cloud Logging directly (that would put Google Cloud credentials in the browser),
// so each entry is sent to the backend route POST /api/log-frontend, which writes it to Cloud Logging.
// Entry shape: { level, event, details, url, timestamp }
```

**Function** (`services/analysisApi.js`):

```js
/**
 * Runs the analysis and resolves with the outfitId the API returns.
 * The voice note is optional and is left out of the request when there is none.
 * The API requires the signed-in user's Firebase ID token, sent as a Bearer token.
 */
export const analyzeOutfit = async ({ imageUrl, audioUrl, outfitName, occasion, category }) => {
```

**Why, not just what** (`context/AuthContext.jsx`):

```js
// Signed-in users are signed out after 2 hours without activity
const SESSION_TIMEOUT_MS = 2 * 60 * 60 * 1000;
...
// Storage can be blocked (private windows), so every access is wrapped
```

**Inside a page** (`pages/Home/Home.jsx`):

```js
// One graph point per week, labelled with the API's week number; a week with no score has no point
const journeyPoints = rangeWeeks.map((week) => ({
  score: week.averageOutfitScore,
  label: `W${week.week}`,
}));
```

## Other conventions

- Function components and hooks only, no class components.
- Every API call has a timeout, and every error is turned into a plain message for the user by `services/apiError.js`.
- No personal data is sent to Google Analytics or Cloud Logging: no passwords, tokens, typed text or full URLs.
- ESLint with the `react-app` rules (from Create React App).
