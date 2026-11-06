/**
 * @fileoverview Custom hook for document upload logic
 * @author My Finances Analyst Team
 * @version 1.0.0
 */

import { useState, useCallback, useContext } from 'react';
import { useDropzone } from 'react-dropzone';
import axios from 'axios';
import { AuthContext } from '../../contexts/AuthContext';
import { getApiBaseUrl } from '../../utils/constants';

// Helper function to get correct API URL for both local and production
const getApiUrl = (endpoint) => {
  return `${getApiBaseUrl()}${endpoint}`;
};

/**
 * Custom hook for document upload functionality
 * @returns {Object} Document upload state and functions
 */
export default function useDocumentUpload() {
  const { token, setToken } = useContext(AuthContext);
  const [files, setFiles] = useState([]);
  const [processing, setProcessing] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);
  const [progress, setProgress] = useState({ current: 0, total: 0, uploadProgress: 0 });
  const [detailedProgress, setDetailedProgress] = useState(null);
  const [progressInterval, setProgressInterval] = useState(null);
  const [tableData, setTableData] = useState(null);
  const [lastFile, setLastFile] = useState(null);

  const onDrop = useCallback((acceptedFiles) => {
    // Accept PDFs and images (jpg, jpeg, png, bmp, tiff, heic, webp)
    const validFiles = acceptedFiles.filter(f => 
      f.type === 'application/pdf' || 
      f.type.startsWith('image/')
    );
    
    if (validFiles.length === 0) {
      setError('Please select valid PDF or image files (JPG, PNG, BMP, TIFF, HEIC, WebP)');
      return;
    }
    
    if (validFiles.length > 200) {
      setError(`Too many files selected. Please select up to 200 files only. You selected ${validFiles.length} files.`);
      setFiles([]);
      return;
    }
    setFiles(validFiles);
    setError(null);
    setResult(null);
    setTableData(null);
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'application/pdf': ['.pdf'],
      'image/jpeg': ['.jpg', '.jpeg'],
      'image/png': ['.png'],
      'image/bmp': ['.bmp'],
      'image/tiff': ['.tiff'],
      'image/heic': ['.heic'],
      'image/webp': ['.webp']
    },
    multiple: true
  });

  const startProgressPolling = (progressId) => {
    const interval = setInterval(async () => {
      try {
        const response = await axios.get(getApiUrl(`/api/progress/${progressId}`), {
          headers: { Authorization: `Bearer ${token}` }
        });
        const progressData = response.data;
        setDetailedProgress(progressData);

        if (progressData.status === 'completed' || progressData.status === 'error') {
          clearInterval(interval);
          setProgressInterval(null);
        }
      } catch (err) {
        console.error('Error fetching progress:', err);
        clearInterval(interval);
        setProgressInterval(null);
      }
    }, 1000);

    setProgressInterval(interval);
  };

  const handleShowTable = async (filename) => {
    try {
      const response = await axios.get(getApiUrl(`/api/files/table/${filename}`), {
        headers: { Authorization: `Bearer ${token}` }
      });
      setTableData(response.data);
      setLastFile(filename);
    } catch (error) {
      console.error('Error loading table data:', error);
      setError('The statement was read, but the table could not be loaded. Download the CSV instead.');
    }
  };

  const processDocument = async () => {
    if (!files.length) return;

    setProcessing(true);
    setError(null);
    setProgress({ current: 0, total: files.length, uploadProgress: 0 });

    const formData = new FormData();
    files.forEach(file => formData.append('files', file));

    try {
      const response = await axios.post(getApiUrl('/api/documents/upload'), formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
          Authorization: `Bearer ${token}`
        },
        onUploadProgress: (progressEvent) => {
          const percentCompleted = Math.round((progressEvent.loaded * 100) / progressEvent.total);
          setProgress(prev => ({ ...prev, uploadProgress: percentCompleted }));
        }
      });

      if (response.data.progress_id) {
        startProgressPolling(response.data.progress_id);
      }

      setResult(response.data);
      if (response.data.output_file) {
        setTimeout(() => handleShowTable(response.data.output_file), 0);
      }
    } catch (err) {
      let errorMessage = err.response?.data?.detail || 'The statement could not be read. Check the file is a Bank Millennium statement and try again.';

      if (errorMessage.toLowerCase().includes('quota exceeded')) {
        errorMessage = 'The monthly reading limit has been reached, so no more pages can be processed this month. Try again next month.';
      } else if (errorMessage.toLowerCase().includes('rate limit') || errorMessage.toLowerCase().includes('timeout')) {
        errorMessage = 'Too many pages were sent at once. Wait a minute, then try again with fewer files.';
      }

      setError(errorMessage);
    } finally {
      if (progressInterval) {
        clearInterval(progressInterval);
        setProgressInterval(null);
      }
      setProcessing(false);
      setProgress({ current: 0, total: 0, uploadProgress: 0 });
    }
  };

  const downloadFile = async (filename) => {
    try {
      const response = await axios.get(getApiUrl(`/api/files/download/${filename}`), {
        responseType: 'blob',
        headers: { Authorization: `Bearer ${token}` }
      });

      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', filename);
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch (err) {
      setError('The CSV could not be downloaded. Try again.');
    }
  };

  const resetState = () => {
    setFiles([]);
    setResult(null);
    setError(null);
    setProgress({ current: 0, total: 0, uploadProgress: 0 });
    setDetailedProgress(null);
    setTableData(null);
    if (progressInterval) {
      clearInterval(progressInterval);
      setProgressInterval(null);
    }
  };

  return {
    files,
    processing,
    result,
    error,
    progress,
    detailedProgress,
    tableData,
    lastFile,
    token,
    getRootProps,
    getInputProps,
    isDragActive,
    onDrop,
    processDocument,
    downloadFile,
    resetState
  };
}
