/**
 * @fileoverview API service for handling HTTP requests to the backend
 * @author My Finances Analyst Team
 * @version 1.0.0
 */

import axios from 'axios';
import { API_BASE_URL } from '../utils/constants';

// Log the API configuration on module load
console.log('API Service initialized');
console.log('REACT_APP_API_URL:', process.env.REACT_APP_API_URL);
console.log('API_BASE_URL:', API_BASE_URL);

/**
 * Creates an axios instance with default configuration
 */
// Build base URL: prefer REACT_APP_API_URL (the backend root) and append /api,
// otherwise fall back to the in-repo API_BASE_URL which already resolves to '/api' for production.
const rawApiRoot = process.env.REACT_APP_API_URL || '';
const resolvedBaseURL = rawApiRoot
  ? `${rawApiRoot.replace(/\/$/, '')}/api`
  : API_BASE_URL;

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
    console.log('API Request:', config.method?.toUpperCase(), config.url);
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
    console.log('API Response:', response.config.method?.toUpperCase(), response.config.url, response.status);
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

/**
 * Transaction API endpoints
 */
export const transactionAPI = {
  /**
   * Fetches all curated transactions
   * @param {string} token - Authentication token
   * @returns {Promise<Array>} Array of transaction objects
   */
  async getCuratedTransactions(token) {
    try {
      const response = await api.get('/transactions/curated', {
        headers: { Authorization: `Bearer ${token}` }
      });
      return response.data;
    } catch (error) {
      throw new Error(
        error.response?.data?.detail || 'Failed to fetch transaction data'
      );
    }
  },

  /**
   * Triggers transaction categorization
   * @param {string} token - Authentication token
   * @returns {Promise<Object>} Success response
   */
  async triggerCategorization(token) {
    try {
      const response = await api.post('/transactions/categorize', {}, {
        headers: { Authorization: `Bearer ${token}` }
      });
      return response.data;
    } catch (error) {
      throw new Error(
        error.response?.data?.detail || 'Failed to trigger categorization'
      );
    }
  }
};

/**
 * Document processing API endpoints
 */
export const documentAPI = {
  /**
   * Uploads and processes documents
   * @param {FileList} files - Files to upload
   * @param {string} token - Authentication token
   * @param {Function} onUploadProgress - Progress callback
   * @returns {Promise<Object>} Processing result
   */
  async uploadDocuments(files, token, onUploadProgress) {
    const formData = new FormData();
    Array.from(files).forEach(file => formData.append('files', file));

    try {
      const response = await api.post('/documents/upload', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
          Authorization: `Bearer ${token}`
        },
        onUploadProgress
      });
      return response.data;
    } catch (error) {
      throw new Error(
        error.response?.data?.detail || 'Document processing failed'
      );
    }
  }
};

/**
 * File management API endpoints
 */
export const fileAPI = {
  /**
   * Downloads a processed CSV file
   * @param {string} filename - Name of the file to download
   * @param {string} token - Authentication token
   * @returns {Promise<Blob>} File blob
   */
  async downloadFile(filename, token) {
    try {
      const response = await api.get(`/files/download/${filename}`, {
        responseType: 'blob',
        headers: { Authorization: `Bearer ${token}` }
      });
      return response.data;
    } catch (error) {
      throw new Error('Download failed');
    }
  },

  /**
   * Gets CSV file content as table data
   * @param {string} filename - Name of the CSV file
   * @param {string} token - Authentication token
   * @returns {Promise<Object>} Table data with columns and rows
   */
  async getTableData(filename, token) {
    try {
      const response = await api.get(`/files/table/${filename}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      return response.data;
    } catch (error) {
      throw new Error('Failed to load table data');
    }
  },

  /**
   * Saves table data to database
   * @param {Array} tableData - Array of row objects
   * @param {string} token - Authentication token
   * @returns {Promise<Object>} Save result
   */
  async saveTableData(tableData, token) {
    try {
      const response = await api.post('/files/save-table', {
        table_data: tableData
      }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      return response.data;
    } catch (error) {
      throw new Error(
        error.response?.data?.detail || 'Failed to save table data'
      );
    }
  }
};

export default api;
