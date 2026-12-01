// Keeps track of the signed-in Firebase user for the whole app.
// Also signs the user out after 2 hours without any activity (last activity is kept in localStorage).

import React, { createContext, useContext, useEffect, useState } from 'react';
import { useDispatch } from 'react-redux';
import { onAuthStateChanged, signOut as firebaseSignOut } from 'firebase/auth';
import { auth } from '../services/firebase';
import { setSessionUser, clearUser } from '../redux/slices/appSlice';
import { logToCloud, LOG_LEVELS } from '../services/logger';

const AuthContext = createContext(null);

// Signed-in users are signed out after 2 hours without activity
const SESSION_TIMEOUT_MS = 2 * 60 * 60 * 1000;
const ACTIVITY_KEY = 'fitcheck:lastActivity';
const ACTIVITY_EVENTS = ['mousedown', 'keydown', 'touchstart', 'scroll'];
const CHECK_INTERVAL_MS = 60 * 1000;
const ACTIVITY_SAVE_GAP_MS = 60 * 1000;

// Storage can be blocked (private windows), so every access is wrapped
const readLastActivity = () => {
  try {
    return Number(localStorage.getItem(ACTIVITY_KEY)) || 0;
  } catch (err) {
    return 0;
  }
};

// Saves the time of the user's last activity
const writeLastActivity = (time) => {
  try {
    localStorage.setItem(ACTIVITY_KEY, String(time));
  } catch (err) {
    // Without storage the timer still runs for this open tab
  }
};

// Removes the saved last-activity time (on sign out)
const clearLastActivity = () => {
  try {
    localStorage.removeItem(ACTIVITY_KEY);
  } catch (err) {
    // Nothing to clear
  }
};

// Provides the current user, loading state and signOut to the whole app
export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const dispatch = useDispatch();

  useEffect(() => {
    // Without Firebase config there is no session to restore
    if (!auth) {
      setLoading(false);
      return undefined;
    }

    // Fires on page load (restores the saved session) and on every sign-in or sign-out.
    // Keeps the Redux user in step, so pages can read the name from the store.
    const unsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
      setUser(firebaseUser);
      if (firebaseUser) {
        dispatch(setSessionUser({
          uid: firebaseUser.uid,
          email: firebaseUser.email,
          name: firebaseUser.displayName,
        }));
      } else {
        dispatch(clearUser());
      }
      setLoading(false);
    });
    return unsubscribe;
  }, [dispatch]);

  // reason: "user" when they press Sign out, "inactivity_timeout" when the 2 hours run out
  const signOut = async (reason = 'user') => {
    logToCloud(LOG_LEVELS.INFO, 'sign_out', { reason: typeof reason === 'string' ? reason : 'user' });
    if (auth) {
      await firebaseSignOut(auth);
    }
    clearLastActivity();
    setUser(null);
    dispatch(clearUser());
  };

  // While signed in: sign out after 2 hours without activity, including when the app was closed
  useEffect(() => {
    if (!user) return undefined;

    const checkTimeout = () => {
      const lastActivity = readLastActivity();
      if (lastActivity && Date.now() - lastActivity >= SESSION_TIMEOUT_MS) {
        signOut('inactivity_timeout');
        return true;
      }
      return false;
    };

    // The 2 hours start at sign-in, unless an earlier activity is already stored
    if (checkTimeout()) return undefined;
    if (!readLastActivity()) writeLastActivity(Date.now());

    let lastSaved = Date.now();
    const markActive = () => {
      const now = Date.now();
      if (now - lastSaved < ACTIVITY_SAVE_GAP_MS) return;
      lastSaved = now;
      writeLastActivity(now);
    };
    const onVisibilityChange = () => {
      if (document.visibilityState === 'visible') checkTimeout();
    };

    ACTIVITY_EVENTS.forEach((eventName) =>
      document.addEventListener(eventName, markActive, { capture: true, passive: true })
    );
    document.addEventListener('visibilitychange', onVisibilityChange);
    const interval = setInterval(checkTimeout, CHECK_INTERVAL_MS);

    return () => {
      ACTIVITY_EVENTS.forEach((eventName) =>
        document.removeEventListener(eventName, markActive, { capture: true })
      );
      document.removeEventListener('visibilitychange', onVisibilityChange);
      clearInterval(interval);
    };
    // signOut is recreated on each render; the effect only needs to follow the signed-in user
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  return (
    <AuthContext.Provider value={{ user, loading, signOut }}>
      {children}
    </AuthContext.Provider>
  );
};

// Reads the auth context; must be used inside AuthProvider
export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used inside AuthProvider');
  }
  return context;
};
