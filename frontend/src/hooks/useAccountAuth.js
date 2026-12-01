// Email and password sign in / sign up.
// Calls the FitCheck backend first, then starts the Firebase session in the browser.

import { useState } from "react";
import { useDispatch } from "react-redux";
import { signInWithEmailAndPassword, updateProfile } from "firebase/auth";
import { auth } from "../services/firebase";
import { signUpWithApi, signInWithApi } from "../services/authApi";
import { trackEvent } from "../services/analytics";
import { logStep } from "../services/logger";
import { AppError, getErrorMessage, DEFAULT_MESSAGE } from "../services/apiError";
import { setSessionUser } from "../redux/slices/appSlice";

// Friendly text for the Firebase errors a visitor is most likely to see.
// Any other Firebase error gets a generic message, never Firebase's raw text.
const friendlyFirebaseError = (err) => {
  const code = err?.code || "";
  if (["auth/invalid-credential", "auth/wrong-password", "auth/user-not-found"].includes(code)) {
    return "Email or password is incorrect.";
  }
  if (code === "auth/too-many-requests") {
    return "Too many attempts. Please wait a moment and try again.";
  }
  if (code === "auth/network-request-failed") {
    return "Could not reach the server. Check your connection and try again.";
  }
  return DEFAULT_MESSAGE;
};

/**
 * Sign-up and sign-in logic for the form pages.
 * 1. The FitCheck API creates or checks the account.
 * 2. Firebase signs the browser in, so uploads and saved data work.
 */
export const useAccountAuth = () => {
  const [submitting, setSubmitting] = useState(false);
  const [authError, setAuthError] = useState(null);
  const dispatch = useDispatch();

  // Resolves with the Firebase user once the browser session is started
  const startFirebaseSession = async (email, password) => {
    if (!auth) {
      throw new AppError("Sign-in is not set up yet. Please try again later.", {
        code: "config/firebase-missing",
      });
    }
    const credential = await logStep("firebaseEmailSignIn", () =>
      signInWithEmailAndPassword(auth, email, password)
    );
    return credential.user;
  };

  // Signs in with the API, then starts the Firebase session
  const signIn = async ({ email, password }) => {
    setSubmitting(true);
    setAuthError(null);
    try {
      const apiResult = await signInWithApi({ email, password });
      const firebaseUser = await startFirebaseSession(email, password);
      dispatch(setSessionUser({
        uid: firebaseUser.uid,
        email: firebaseUser.email,
        name: apiResult?.user?.name || firebaseUser.displayName,
      }));
      trackEvent("sign_in_success");
      return true;
    } catch (err) {
      console.error("Sign in error:", err);
      setAuthError(
        err?.code?.startsWith("auth/")
          ? friendlyFirebaseError(err)
          : getErrorMessage(err, DEFAULT_MESSAGE)
      );
      trackEvent("sign_in_failed");
      return false;
    } finally {
      setSubmitting(false);
    }
  };

  // Creates the account with the API, then signs the new user in
  const signUp = async ({ fullName, email, password, styleInterests }) => {
    setSubmitting(true);
    setAuthError(null);
    try {
      await signUpWithApi({ fullName, email, password, styleInterests });
    } catch (err) {
      console.error("Sign up error:", err);
      setAuthError(getErrorMessage(err, DEFAULT_MESSAGE));
      trackEvent("sign_up_failed");
      setSubmitting(false);
      return false;
    }

    try {
      const firebaseUser = await startFirebaseSession(email, password);

      // Save the name on the Firebase profile too, so it is still known after a page reload
      try {
        await updateProfile(firebaseUser, { displayName: fullName });
      } catch (profileError) {
        console.error("Saving display name failed:", profileError);
      }

      dispatch(setSessionUser({ uid: firebaseUser.uid, email: firebaseUser.email, name: fullName }));
      trackEvent("sign_up_success");
      return true;
    } catch (err) {
      // The account exists, so the visitor only needs to sign in
      console.error("Session after sign up failed:", err);
      setAuthError("Your account was created. Please sign in to continue.");
      return false;
    } finally {
      setSubmitting(false);
    }
  };

  return { submitting, authError, signIn, signUp };
};

export default useAccountAuth;
