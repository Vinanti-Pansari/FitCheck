// Environment Configuration Service

// The one FitCheck API base URL. Set REACT_APP_API_URL to change it for every API.
const fitcheckApiUrl =
  process.env.REACT_APP_API_URL || 'https://fitcheck-api-7kphizq4ua-uc.a.run.app/api';

const config = {
  // API
  apiBaseUrl: process.env.REACT_APP_API_BASE_URL || 'http://localhost:3001/api',
  apiMode: process.env.REACT_APP_API_MODE || 'mock', // 'mock' or 'real'

  // Firebase (Project 2)
  firebase: {
    apiKey: process.env.REACT_APP_FIREBASE_API_KEY,
    authDomain: process.env.REACT_APP_FIREBASE_AUTH_DOMAIN,
    projectId: process.env.REACT_APP_FIREBASE_PROJECT_ID,
    storageBucket: process.env.REACT_APP_FIREBASE_STORAGE_BUCKET,
    messagingSenderId: process.env.REACT_APP_FIREBASE_MESSAGING_SENDER_ID,
    appId: process.env.REACT_APP_FIREBASE_APP_ID
  },

  // FitCheck backend endpoints, all built from fitcheckApiUrl
  authApiBaseUrl: fitcheckApiUrl, // sign up and sign in (POST /auth/...)
  analysisApiUrl: `${fitcheckApiUrl}/analyze`, // outfit analysis (POST, returns outfitId)
  outfitAnalysisApiUrl: `${fitcheckApiUrl}/getOutfitAnalysis`, // saved analysis (GET)
  outfitPhotoApiBaseUrl: `${fitcheckApiUrl}/outfits`, // outfit photo URL (GET)
  contactApiUrl: `${fitcheckApiUrl}/sendMessage`, // contact form message (POST)
  myFitListApiUrl: `${fitcheckApiUrl}/getMyFitList`, // the user's outfits for My Fits (GET)
  favouriteListApiUrl: `${fitcheckApiUrl}/getFavouriteList`, // the user's favourite outfits (GET)
  saveFavouritesApiUrl: `${fitcheckApiUrl}/saveFavourites`, // add or remove a favourite (POST)
  averageAnalysisApiUrl: `${fitcheckApiUrl}/getAverageAnalysis`, // dashboard averages for the user (GET)
  frontendLogApiUrl: `${fitcheckApiUrl}/log-frontend`, // frontend log entries for Cloud Logging (POST)
  styleJourneyApiUrl: `${fitcheckApiUrl}/getStyleJourney`, // weekly style scores and outfits for the Style Journey (GET)
  profileApiUrl: `${fitcheckApiUrl}/profile`, // the signed-in user's profile (GET to read, PATCH to update)

  // Google Analytics 4 Measurement ID (G-XXXXXXXXXX). Empty means no tracking.
  googleAnalyticsId: process.env.REACT_APP_GA_MEASUREMENT_ID,

  // OAuth client used by the Google Photos picker (Google Cloud -> Credentials)
  googleClientId: process.env.REACT_APP_GOOGLE_CLIENT_ID,

  // Google Cloud (Project 2)
  googleCloud: {
    projectId: process.env.REACT_APP_GOOGLE_CLOUD_PROJECT_ID,
    region: process.env.REACT_APP_GOOGLE_CLOUD_REGION || 'us-central1'
  },

  // App
  env: process.env.REACT_APP_ENV || 'development',
  isDevelopment: process.env.REACT_APP_ENV === 'development',
  isProduction: process.env.REACT_APP_ENV === 'production'
};

export default config;
