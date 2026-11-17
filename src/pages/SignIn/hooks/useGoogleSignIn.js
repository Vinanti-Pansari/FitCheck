import { useState } from 'react';
import { GoogleAuthProvider, signInWithPopup } from 'firebase/auth';
import { auth } from '../../../services/firebase';
import { trackEvent } from '../../../services/analytics';
import config from '../../../services/config';

const googleProvider = new GoogleAuthProvider();
// Always show the account picker, so a signed-out user can choose a different Google account
googleProvider.setCustomParameters({ prompt: 'select_account' });

// Sometimes the browser never reports a closed popup, so the sign-in promise can hang.
// This timeout makes sure the button always comes back.
const POPUP_TIMEOUT_MS = 90 * 1000;

// Errors caused on purpose (closing the popup) or by our timeout are not shown to the visitor
const QUIET_CODES = ['auth/popup-closed-by-user', 'auth/cancelled-popup-request', 'auth/popup-timeout'];

// Turns a Firebase error code into a message the visitor can act on
const getSignInErrorMessage = (err) => {
  switch (err.code) {
    case 'auth/popup-blocked':
      return 'Your browser blocked the sign-in window. Allow pop-ups for this site and try again.';
    case 'auth/network-request-failed':
      return 'No internet connection. Check your connection and try again.';
    case 'auth/account-exists-with-different-credential':
      return 'This email is already registered with a different sign-in method. Try signing in another way.';
    case 'auth/unauthorized-domain':
      return 'This website is not authorized for Google sign-in yet. Please contact the site owner.';
    case 'backend/session-failed':
      return 'We could not save your account. Please try again.';
    case 'config/missing':
      return 'Google sign-in is not set up yet. Please try again later.';
    default:
      return 'Google sign-in failed. Please try again.';
  }
};

// Opens Google's sign-in popup and resolves with the signed-in Firebase user
const openGooglePopup = () => {
  if (!auth) {
    const err = new Error('Firebase is not configured. Add the REACT_APP_FIREBASE_* values to .env and restart the app.');
    err.code = 'config/missing';
    return Promise.reject(err);
  }

  let timer;
  const timeout = new Promise((_, reject) => {
    timer = setTimeout(() => {
      const err = new Error('Google sign-in timed out.');
      err.code = 'auth/popup-timeout';
      reject(err);
    }, POPUP_TIMEOUT_MS);
  });

  return Promise.race([signInWithPopup(auth, googleProvider), timeout])
    .then((result) => result.user)
    .finally(() => clearTimeout(timer));
};

// Sends the Firebase ID token to our backend, which creates or updates the user in Firestore.
// The backend reads the uid and email from the verified token, so nothing is sent in the body.
const saveUserToBackend = async (user) => {
  // Backend is not connected yet in mock mode, so skip the call there
  if (config.apiMode !== 'real') return null;

  const token = await user.getIdToken();
  const res = await fetch(`${config.apiBaseUrl}/auth/session`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}` },
  });

  if (!res.ok) {
    const err = new Error('Failed to save user to backend.');
    err.code = 'backend/session-failed';
    throw err;
  }
  return res.json();
};

/**
 * Google sign-in for any page.
 * Usage: const { signIn, busy, error } = useGoogleSignIn({ onSuccess: () => navigate('/discover') });
 */
export const useGoogleSignIn = ({ onSuccess } = {}) => {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const signIn = async () => {
    setBusy(true);
    setError('');

    // When the Google popup closes, this window regains focus.
    // Re-enable the button then, without waiting for Google's reply.
    let released = false;
    const release = () => {
      if (!released) {
        released = true;
        setBusy(false);
      }
    };
    const onWindowFocus = () => release();
    window.addEventListener('focus', onWindowFocus);

    try {
      const user = await openGooglePopup();
      await saveUserToBackend(user);
      trackEvent('google_sign_in_success');
      if (onSuccess) onSuccess(user);
    } catch (err) {
      if (QUIET_CODES.includes(err.code)) {
        trackEvent('google_sign_in_cancelled', { reason: err.code });
      } else {
        trackEvent('google_sign_in_failed', { reason: err.code || 'unknown' });
        setError(getSignInErrorMessage(err));
      }
    } finally {
      window.removeEventListener('focus', onWindowFocus);
      release();
    }
  };

  return { signIn, busy, error };
};
