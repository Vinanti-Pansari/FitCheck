// Holds the Contact form fields and sends the message to the API.
// Not used by any page right now: the Contact page uses services/contactApi.

import { useState } from 'react';
import api from '../services/api';
import { getErrorMessage } from '../services/apiError';

/**
 * Custom hook for contact form submission
 * Handles form state, validation, and API call
 */
export const useContactForm = () => {
  const [formData, setFormData] = useState({ name: '', email: '', message: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(false);

  // Updates one form field as the user types
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  // Sends the message to the API and shows success or an error
  const submitForm = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setSuccess(false);

    // Basic validation
    if (!formData.name || !formData.email || !formData.message) {
      setError('All fields are required');
      setLoading(false);
      return;
    }

    try {
      await api.post('/contact', formData);
      setSuccess(true);
      setFormData({ name: '', email: '', message: '' });
    } catch (err) {
      setError(getErrorMessage(err, 'We could not send your message. Please try again.'));
    } finally {
      setLoading(false);
    }
  };

  // Clears the form and any message
  const resetForm = () => {
    setFormData({ name: '', email: '', message: '' });
    setError(null);
    setSuccess(false);
  };

  return {
    formData,
    handleChange,
    submitForm,
    resetForm,
    loading,
    error,
    success,
  };
};
