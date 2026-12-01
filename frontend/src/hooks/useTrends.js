// Older hook that loads style trends from the API. Not used by any page right now.

import { useState, useEffect } from 'react';
import api from '../services/api';
import { getErrorMessage } from '../services/apiError';

/**
 * Custom hook for fetching and managing trend data
 * Handles trends loading, caching, and refresh
 */
export const useTrends = () => {
  const [trends, setTrends] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Loads the trends
  const fetchTrends = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await api.get('/trends');
      setTrends(response.data);
    } catch (err) {
      setError(getErrorMessage(err, 'We could not load trends. Please try again.'));
      console.error('Trends error:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTrends();
  }, []);

  // Loads the trends again
  const refreshTrends = () => {
    fetchTrends();
  };

  return {
    trends,
    loading,
    error,
    refreshTrends,
  };
};
