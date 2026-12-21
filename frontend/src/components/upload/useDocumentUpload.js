import { useState, useCallback, useMemo } from 'react';
import { useDropzone } from 'react-dropzone';
import api from '../../services/api';
import { SAMPLE_STATEMENT } from './sampleStatement';

// Must match MAX_FILES_PER_UPLOAD and ALLOWED_EXTENSIONS in backend/app/routers/documents.py.
const MAX_FILES = 2;
const ALLOWED_FILE = /\.(pdf|jpe?g|png|bmp|tiff|heic|heif)$/i;

/**
 * The Scan page's state: files to add, the read in progress, and the review of
 * what was read. The review keeps the rows as read (original) next to the rows
 * as corrected, so edits can be counted, undone one cell at a time and exported.
 * Uses the shared api client, so an expired session sends the user back to sign-in.
 */
export default function useDocumentUpload() {
  const [files, setFiles] = useState([]);
  const [processing, setProcessing] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [error, setError] = useState(null);
  const [review, setReview] = useState(null); // { name, seconds, sample, columns, original, rows }

  const edits = useMemo(() => {
    if (!review) return 0;
    let n = 0;
    review.rows.forEach((row, r) => row.forEach((cell, c) => { if ((cell ?? '') !== (review.original[r][c] ?? '')) n += 1; }));
    return n;
  }, [review]);

  const onDrop = useCallback((acceptedFiles) => {
    // Same formats the backend accepts; the camera path bypasses the dropzone filter.
    const validFiles = acceptedFiles.filter((f) => ALLOWED_FILE.test(f.name));
    if (validFiles.length === 0) {
      setError('Please choose a PDF or an image (JPG, PNG, BMP, TIFF, HEIC).');
      return;
    }
    if (validFiles.length > MAX_FILES) {
      setError(`Choose up to ${MAX_FILES} files at a time. You chose ${validFiles.length}.`);
      setFiles([]);
      return;
    }
    setFiles(validFiles);
    setError(null);
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'application/pdf': ['.pdf'],
      'image/jpeg': ['.jpg', '.jpeg'],
      'image/png': ['.png'],
      'image/bmp': ['.bmp'],
      'image/tiff': ['.tiff'],
      'image/heic': ['.heic', '.heif'],
    },
    multiple: true,
  });

  const startReview = (name, seconds, table, sample = false) =>
    setReview({ name, seconds, sample, columns: table.columns, original: table.rows, rows: table.rows.map((r) => [...r]) });

  const processDocument = async () => {
    if (!files.length) return;
    setProcessing(true);
    setError(null);
    setUploadProgress(0);

    const formData = new FormData();
    files.forEach((file) => formData.append('files', file));

    try {
      const { data } = await api.post('/documents/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
        timeout: 300000, // reading two statements can take longer than the client's default
        onUploadProgress: (e) => setUploadProgress(Math.round((e.loaded * 100) / (e.total || e.loaded || 1))),
      });
      if (data.status !== 'success') setError(data.message);
      if (!data.output_file) {
        if (data.status === 'success') setError('No transactions were found. Check the file is a Bank Millennium statement.');
        return;
      }
      try {
        const table = await api.get(`/files/table/${data.output_file}`);
        startReview(files.map((f) => f.name).join(', '), data.processing_time, table.data);
        setFiles([]);
      } catch {
        setError('The statement was read, but its transactions could not be loaded. Try reading it again.');
      }
    } catch (err) {
      let message = err.response?.data?.detail || 'The statement could not be read. Check the file is a Bank Millennium statement and try again.';
      if (message.toLowerCase().includes('quota exceeded')) {
        message = 'The monthly reading limit has been reached, so no more pages can be read this month. Try the sample statement instead.';
      } else if (message.toLowerCase().includes('rate limit') || message.toLowerCase().includes('timeout')) {
        message = 'Too many pages were sent at once. Wait a minute, then try again with fewer files.';
      }
      setError(message);
    } finally {
      setProcessing(false);
    }
  };

  const loadSample = () => {
    setError(null);
    setFiles([]);
    startReview(SAMPLE_STATEMENT.filename, null, SAMPLE_STATEMENT, true);
  };

  const setCell = (r, c, value) =>
    setReview((prev) => ({ ...prev, rows: prev.rows.map((row, i) => (i === r ? row.map((cell, j) => (j === c ? value : cell)) : row)) }));

  const revertCell = (r, c) => setCell(r, c, review.original[r][c]);

  /** Back to adding files; asks first when corrections would be thrown away. */
  const resetState = () => {
    if (edits > 0 && !window.confirm(`Discard your ${edits} ${edits === 1 ? 'correction' : 'corrections'} to this statement?`)) return false;
    setFiles([]);
    setError(null);
    setUploadProgress(0);
    setReview(null);
    return true;
  };

  return {
    files,
    processing,
    uploadProgress,
    error,
    review,
    edits,
    getRootProps,
    getInputProps,
    isDragActive,
    onDrop,
    processDocument,
    loadSample,
    setCell,
    revertCell,
    resetState,
  };
}
