// Older sign in / sign up / sign out hook that calls the API with axios.
// Not used by any page right now: the app uses useAccountAuth and AuthContext.

import { useState } from 'react';
import api from '../services/api';
import { getErrorMessage } from '../services/apiError';

/**
 * Custom hook for authentication (sign in, sign up, sign out)
 * Handles login state, validation, and API calls
 */
export const useAuthentication = () => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Signs in and stores the returned user
  const signIn = async (email, password) => {
    setLoading(true);
    setError(null);
    try {
      const response = await api.post('/auth/signin', { email, password });
      setUser(response.data.user);
      localStorage.setItem('token', response.data.token);
      return response.data;
    } catch (err) {
      setError(getErrorMessage(err, 'Sign in failed. Please try again.'));
      console.error('Auth error:', err);
    } finally {
      setLoading(false);
    }
  };

  // Creates an account and stores the returned user
  const signUp = async (email, password, name) => {
    setLoading(true);
    setError(null);
    try {
      const response = await api.post('/auth/signup', { email, password, name });
      setUser(response.data.user);
      localStorage.setItem('token', response.data.token);
      return response.data;
    } catch (err) {
      setError(getErrorMessage(err, 'Sign up failed. Please try again.'));
    } finally {
      setLoading(false);
    }
  };

  // Clears the user and the saved token
  const signOut = () => {
    setUser(null);
    localStorage.removeItem('token');
  };

  return {
    user,
    loading,
    error,
    signIn,
    signUp,
    signOut,
  };
};
