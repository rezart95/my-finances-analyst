/**
 * @fileoverview API service for handling HTTP requests to the backend
 * @author Statement Lens
 * @version 1.0.0
 */

import axios from 'axios';
import { getApiBaseUrl } from '../utils/constants';

// getApiBaseUrl() is the backend root (REACT_APP_API_URL, or localhost:8001 in development, or '/api');
// strip any trailing /api so the API prefix is added exactly once.
const resolvedBaseURL = `${getApiBaseUrl().replace(/\/(api)?\/?$/, '')}/api`;

const api = axios.create({
  baseURL: resolvedBaseURL,
  timeout: 90000, // 90 seconds timeout (for cold starts on free tier)
  headers: {
    'Content-Type': 'application/json',
  },
});

/**
 * Request interceptor to add authentication token
 */
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    console.error('API Request Error:', error);
    return Promise.reject(error);
  }
);

/**
 * Response interceptor for error handling
 */
api.interceptors.response.use(
  (response) => {
    return response;
  },
  (error) => {
    console.error('API Response Error:', error.config?.url, error.response?.status, error.message);
    // Handle common error scenarios
    if (error.response?.status === 401) {
      // Token expired or invalid
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export default api;
