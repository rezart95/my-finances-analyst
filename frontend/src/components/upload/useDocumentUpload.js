/**
 * @fileoverview Custom hook for document upload logic
 * @author Statement Lens
 * @version 1.0.0
 */

import { useState, useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import api from '../../services/api';

// Must match MAX_FILES_PER_UPLOAD and ALLOWED_EXTENSIONS in backend/app/routers/documents.py.
const MAX_FILES = 2;
const ALLOWED_FILE = /\.(pdf|jpe?g|png|bmp|tiff|heic|heif)$/i;

/**
 * Custom hook for document upload functionality.
 * Uses the shared api client, so an expired session sends the user back to sign-in.
 * @returns {Object} Document upload state and functions
 */
export default function useDocumentUpload() {
  const [files, setFiles] = useState([]);
  const [processing, setProcessing] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);
  const [progress, setProgress] = useState({ current: 0, total: 0, uploadProgress: 0 });
  const [tableData, setTableData] = useState(null);
  const [lastFile, setLastFile] = useState(null);

  const onDrop = useCallback((acceptedFiles) => {
    // Same formats the backend accepts; the camera path bypasses the dropzone filter.
    const validFiles = acceptedFiles.filter(f => ALLOWED_FILE.test(f.name));

    if (validFiles.length === 0) {
      setError('Please select a PDF or an image (JPG, PNG, BMP, TIFF, HEIC).');
      return;
    }

    if (validFiles.length > MAX_FILES) {
      setError(`Choose up to ${MAX_FILES} files at a time. You selected ${validFiles.length}.`);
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
      'image/heic': ['.heic', '.heif']
    },
    multiple: true
  });

  const handleShowTable = async (filename) => {
    try {
      const response = await api.get(`/files/table/${filename}`);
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
      const response = await api.post('/documents/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
        timeout: 300000, // reading two statements can take longer than the client's default
        onUploadProgress: (progressEvent) => {
          const percentCompleted = Math.round((progressEvent.loaded * 100) / progressEvent.total);
          setProgress(prev => ({ ...prev, uploadProgress: percentCompleted }));
        }
      });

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
      setProcessing(false);
      setProgress({ current: 0, total: 0, uploadProgress: 0 });
    }
  };

  const downloadFile = async (filename) => {
    try {
      const response = await api.get(`/files/download/${filename}`, { responseType: 'blob' });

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
    setTableData(null);
  };

  return {
    files,
    processing,
    result,
    error,
    progress,
    tableData,
    lastFile,
    getRootProps,
    getInputProps,
    isDragActive,
    onDrop,
    processDocument,
    downloadFile,
    resetState
  };
}
