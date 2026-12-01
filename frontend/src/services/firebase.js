// Starts the Firebase app and exports Auth, Firestore and Storage.
// If the REACT_APP_FIREBASE_* values are missing, these exports are null.

import { initializeApp, getApps, getApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider, signInWithPopup } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import { getStorage } from 'firebase/storage';
import config from './config';

// Only start Firebase when the keys from .env are present.
// Without them, the rest of the site still loads.
const hasConfig = Boolean(config.firebase.apiKey && config.firebase.projectId);

let auth = null;
let db = null;
let storage = null;
if (hasConfig) {
  const app = getApps().length ? getApp() : initializeApp(config.firebase);
  auth = getAuth(app);
  db = getFirestore(app);
  storage = getStorage(app);
}

const googleProvider = new GoogleAuthProvider();

export { auth, db, storage };

// Opens the Google sign-in popup and resolves with the signed-in Firebase user
export async function signInWithGoogle() {
  if (!auth) {
    const err = new Error('Firebase is not configured. Add the REACT_APP_FIREBASE_* values to .env and restart the app.');
    err.code = 'config/missing';
    throw err;
  }
  const result = await signInWithPopup(auth, googleProvider);
  return result.user;
}
