// Axios client for the FitCheck API: adds the sign-in token,
// retries failed GET requests and turns errors into AppError.

import axios from 'axios';
import { normalizeAxiosError } from './apiError';

const API_BASE_URL = process.env.REACT_APP_API_BASE_URL || 'http://localhost:3001/api';

// Axios instance
const axiosInstance = axios.create({
  baseURL: API_BASE_URL,
  timeout: 5000,
  headers: {
    'Content-Type': 'application/json'
  }
});

// Interceptor for auth tokens (Project 2 ready)
axiosInstance.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('authToken');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Retries only safe GET requests, and only for network drops or 502/503/504 replies.
// Timeouts are not retried, so a slow server does not make the visitor wait 3x as long.
const MAX_GET_RETRIES = 2;
const RETRYABLE_STATUS = [502, 503, 504];

// True when a failed GET is worth trying again (network error or 5xx)
const shouldRetry = (error) => {
  const config = error.config || {};
  if ((config.method || 'get').toLowerCase() !== 'get') return false;
  if ((config.__retryCount || 0) >= MAX_GET_RETRIES) return false;
  if (error.response) return RETRYABLE_STATUS.includes(error.response.status);
  return error.code !== 'ECONNABORTED' && error.code !== 'ETIMEDOUT' && !!error.request;
};

// Turns every failed request into an AppError with a friendly message.
// Also clears the stored session when the server says the token is no longer valid.
axiosInstance.interceptors.response.use(
  (response) => response,
  async (error) => {
    if (shouldRetry(error)) {
      const config = error.config;
      config.__retryCount = (config.__retryCount || 0) + 1;
      await new Promise((resolve) => setTimeout(resolve, 400 * config.__retryCount));
      return axiosInstance(config);
    }

    if (error.response?.status === 401) {
      localStorage.removeItem('authToken');
      localStorage.removeItem('token');
    }

    return Promise.reject(normalizeAxiosError(error));
  }
);

// API service. Every call goes to the real API; there is no mock or sample data.
const realApi = {
  getOutfits: () => axiosInstance.get('/outfits'),
  getOutfit: (id) => axiosInstance.get(`/outfits/${id}`),
  createOutfit: (outfit) => axiosInstance.post('/outfits', outfit),
  updateOutfit: (id, outfit) => axiosInstance.put(`/outfits/${id}`, outfit),
  deleteOutfit: (id) => axiosInstance.delete(`/outfits/${id}`),
  analyzeOutfit: (id) => axiosInstance.post(`/analysis/${id}`),
  getTrends: () => axiosInstance.get('/trends'),
  login: (email, password) => axiosInstance.post('/auth/login', { email, password }),
  signup: (data) => axiosInstance.post('/auth/signup', data),
  submitContact: (data) => axiosInstance.post('/contact', data)
};

const API = realApi;

export default API;
