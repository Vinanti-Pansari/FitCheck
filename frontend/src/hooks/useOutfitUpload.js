// Older hook that sends an outfit photo to the API for analysis. Not used by any page right now.

import { useState } from 'react';
import api from '../services/api';
import { getErrorMessage } from '../services/apiError';

/**
 * Custom hook for outfit upload and analysis logic
 * Handles file upload, API call, and response state
 */
export const useOutfitUpload = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [analysisResult, setAnalysisResult] = useState(null);

  // Sends the photo to the API and keeps the analysis result
  const uploadOutfit = async (file) => {
    setLoading(true);
    setError(null);
    try {
      const formData = new FormData();
      formData.append('outfit', file);

      const response = await api.post('/outfits/analyze', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      setAnalysisResult(response.data);
      return response.data;
    } catch (err) {
      setError(getErrorMessage(err, 'We could not analyze this outfit. Please try again.'));
      console.error('Upload error:', err);
    } finally {
      setLoading(false);
    }
  };

  // Clears the result and any error
  const clearAnalysis = () => {
    setAnalysisResult(null);
    setError(null);
  };

  return {
    uploadOutfit,
    clearAnalysis,
    loading,
    error,
    analysisResult,
  };
};
