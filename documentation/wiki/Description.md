# Description

FitCheck lets a signed-in user upload an outfit photo (from their device or from **Google Photos**), record or upload a voice note about it, and choose the outfit's name, occasion and style. The backend sends the photo and audio to **Google Gemini**, which returns scores for color harmony, style matching, balance and layering, and accessories, plus feedback and the best occasion for the look. Results are stored in **Firestore**. The user can then:

- see their average scores and weekly **Style Journey** graph on the Home dashboard,
- browse all their outfits in **My Fits** and save favorites,
- read personalized **Style Tips** for each outfit, and
- edit their **Profile** (name, style goal, favorite aesthetics, photo).

## How the app works

```
Sign in (email or Google)
   → Upload outfit: photo → voice note → details
   → Backend: Gemini analysis + ADK agents → stored in Firestore
   → Style Analysis page (scores and feedback)
   → Home dashboard, My Fits, Favorites, Style Tips, Profile
```

## History of commits

> **TODO (screenshot):** GitHub → Insights → Commits, or the commit list on `main`.

![Commit history](images/commit-history.png)

## Issue board over time

> **TODO (5 screenshots):** the GitHub Project board at 5 points during the project, oldest first.

| # | Date | Screenshot |
|---|---|---|
| 1 | TODO | ![Board 1](images/board-1.png) |
| 2 | TODO | ![Board 2](images/board-2.png) |
| 3 | TODO | ![Board 3](images/board-3.png) |
| 4 | TODO | ![Board 4](images/board-4.png) |
| 5 | TODO | ![Board 5](images/board-5.png) |

## Major code files (frontend)

All paths are under `frontend/src/`.

### App setup

| File | What it does |
|---|---|
| `index.js` | Starts React, Google Analytics, click tracking and error logging, and logs `app_loaded`. |
| `App.jsx` | Sets up the routes, public and signed-in-only pages, the toast system, and page-view tracking. |
| `context/AuthContext.jsx` | Keeps the signed-in Firebase user, signs out, and signs the user out after 2 hours of inactivity. |
| `redux/store.js`, `redux/slices/` | Redux store for the session user and app state. |

### Pages (`pages/`)

| Page | Route | What it does |
|---|---|---|
| `Welcome` | `/` | Landing page for visitors. |
| `SignIn`, `SignUp` | `/signin`, `/signup` | Email and Google sign-in, and account creation. |
| `Home` | `/home` | Dashboard: totals, average analysis, Style Journey graph (1 to 6 weeks), and top 5 looks. |
| `UploadOutfit` | `/upload` | Three-step upload: photo (device or Google Photos), voice note (record or file), details; then sends it for analysis. |
| `StyleAnalysis` | `/analysis` | Shows the Gemini scores and feedback for one outfit. |
| `WeeklyTips` | `/tips` | Best occasion and style tips for one outfit. |
| `MyFits` | `/fits` | All the user's outfits, with infinite scroll. |
| `Favorites` | `/favorites` | Saved outfits, filtered by style category. |
| `Profile` | `/profile` | Name, style goal, aesthetics and profile photo. |
| `About`, `Contact` | `/about`, `/contact` | About the team, and a contact form. |

### Services (`services/`): all calls to the backend and Google

| File | What it does |
|---|---|
| `config.js` | Every API address and setting, read from `.env`. |
| `firebase.js` | Starts Firebase Auth, Firestore and Storage. |
| `authApi.js` | Sign up and sign in through the backend. |
| `analysisApi.js` | Sends an outfit for analysis, and loads its photo and saved analysis. |
| `fitsApi.js` | My Fits list, Favorites list (by category) and saving favorites. |
| `averageAnalysisApi.js`, `styleJourneyApi.js` | Data for the Home dashboard and graph. |
| `tipsApi.js` | Style tips for one outfit. |
| `profileApi.js` | Reads and updates the profile, and uploads the profile photo. |
| `outfitStorage.js` | Uploads the outfit photo and voice note to Firebase Storage, and saves the outfit record in Firestore. |
| `googlePhotos.js` | Google Photos Picker: lets the user choose a photo from their Google Photos account. |
| `apiError.js` | Turns any failed request into a clear message for the user. |
| `analytics.js` | Google Analytics 4: page views and events. |
| `logger.js` | Sends frontend logs to the backend, which writes them to Google Cloud Logging. |

### Hooks and components

| Folder | What it holds |
|---|---|
| `hooks/` | Reusable logic, such as `useFits` (paged lists), `useStyleJourney`, `usePhotoUpload`, `useVoiceUpload`, `useAudioRecorder`, `useGooglePhotosPicker`, `useInfiniteScroll`. |
| `components/` | Reusable UI, such as `Navbar`, `Sidebar`, `FitCard`, `JourneyGraph`, `Modal`, `Loader`, `Toast`, `StyleAnalysis/*`. |

## Major code files (backend)

> **TODO (backend team):** list the backend files the same way: routes, controllers, services (Gemini, ADK agents), middleware (auth, CORS) and models.
