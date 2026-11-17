// Environment Configuration Service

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

  // FitCheck backend used for sign up and sign in
  authApiBaseUrl:
    process.env.REACT_APP_AUTH_API_URL ||
    'https://fitcheck-api-35306326556.us-central1.run.app/api',

  // Outfit analysis API (POST with image/audio URLs, returns outfitId)
  analysisApiUrl:
    process.env.REACT_APP_ANALYSIS_API_URL ||
    'https://fitcheck-api-7kphizq4ua-uc.a.run.app/api/analyze',

  // Loads the saved analysis for one outfit (GET with userId and outfitId in the query)
  outfitAnalysisApiUrl:
    process.env.REACT_APP_OUTFIT_ANALYSIS_API_URL ||
    'https://fitcheck-api-7kphizq4ua-uc.a.run.app/api/getOutfitAnalysis',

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
