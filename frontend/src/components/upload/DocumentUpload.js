/**
 * @fileoverview Document upload component for PDF bank statement processing
 * @author My Finances Auditor Team
 * @version 1.0.0
 */

import React, { useState, useCallback, useContext } from 'react';
import { useDropzone } from 'react-dropzone';
import axios from 'axios';
import { AuthContext } from '../../AuthContext';
import LoadingSpinner from '../ui/LoadingSpinner';
import ResultTable from '../../ResultTable';

// Helper function to get correct API URL for both local and production
const getApiUrl = (endpoint) => {
  const baseUrl = window.location.hostname === 'localhost' 
    ? 'http://localhost:8000' 
    : '';
  return `${baseUrl}${endpoint}`;
};

/**
 * DocumentUpload Component
 * @returns {JSX.Element} Document upload component
 */
export default function DocumentUpload() {
  const { token, setToken } = useContext(AuthContext);
  const [files, setFiles] = useState([]);
  const [processing, setProcessing] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);
  const [progress, setProgress] = useState({ current: 0, total: 0, uploadProgress: 0 });
  const [detailedProgress, setDetailedProgress] = useState(null);
  const [progressInterval, setProgressInterval] = useState(null);
  const [collapsed, setCollapsed] = useState(false);
  const [tableData, setTableData] = useState(null);
  const [lastFile, setLastFile] = useState(null);
  const [unsavedChanges, setUnsavedChanges] = useState(false);

  const onDrop = useCallback((acceptedFiles) => {
    // Accept PDFs and images (jpg, jpeg, png, heic, webp)
    const validFiles = acceptedFiles.filter(f => 
      f.type === 'application/pdf' || 
      f.type.startsWith('image/')
    );
    
    if (validFiles.length === 0) {
      setError('Please select valid PDF or image files (JPG, PNG, HEIC, WebP)');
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
      setError('Failed to load table data');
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
      let errorMessage = err.response?.data?.detail || 'Processing failed';

      if (errorMessage.toLowerCase().includes('quota exceeded')) {
        errorMessage = '🚫 Azure Document Intelligence quota exceeded! You\'ve reached your monthly limit of 500 pages. Please check your Azure portal or contact support for higher limits.';
      } else if (errorMessage.toLowerCase().includes('rate limit') || errorMessage.toLowerCase().includes('timeout')) {
        errorMessage = '⏰ Azure API rate limited. S0 tier supports 100 calls per minute. The system will retry automatically.';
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
      setError('Download failed');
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

  const handleUnsavedChange = (hasUnsavedChanges) => {
    setUnsavedChanges(hasUnsavedChanges);
  };

  // Add to processDocument function
  const refreshTokenIfNeeded = async () => {
    const tokenExpiry = JSON.parse(atob(token.split('.')[1])).exp * 1000;
    if (Date.now() > tokenExpiry - 60000) {  // Refresh 1 min before expiry
      const response = await axios.post(getApiUrl('/api/auth/refresh-token'), {}, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setToken(response.data.access_token);
    }
  };

  return (
    <div className="w-full">
      <div className="bg-white shadow-xl rounded-xl border border-gray-100">
        <div className="px-6 py-4 border-b border-gray-100 flex items-start justify-between">
          <div>
            <h2 className="text-lg font-semibold text-[#6366F1]">
              Upload Transaction Documents
            </h2>
            <p className="mt-1 text-sm text-gray-500">
              Upload up to 200 PDF documents or photos (JPG, PNG, HEIC, WebP) of your bank statements
            </p>
          </div>
          <button
            onClick={() => setCollapsed(c => !c)}
            className="ml-4 mt-1 p-1 rounded-full hover:bg-gray-100 transition-colors"
            title={collapsed ? 'Expand' : 'Collapse'}
            aria-label={collapsed ? 'Expand upload card' : 'Collapse upload card'}
          >
            {collapsed ? (
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-5 h-5 text-[#6366F1]">
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v8m0 0l-4-4m4 4l4-4" />
              </svg>
            ) : (
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-5 h-5 text-[#6366F1]">
                <path strokeLinecap="round" strokeLinejoin="round" d="M16 12H8m0 0l4-4m-4 4l4 4" />
              </svg>
            )}
          </button>
        </div>
        
        {!collapsed && (
          <div className="p-6">
            {/* File Upload Area */}
            <div
              {...getRootProps()}
              className={`border-2 border-dashed rounded-lg p-4 sm:p-6 md:p-8 text-center cursor-pointer transition-colors ${
                isDragActive
                  ? 'border-[#6366F1] bg-[#6366F1] bg-opacity-5'
                  : 'border-gray-300 hover:border-[#6366F1]'
              }`}
            >
              <input {...getInputProps()} />
              <div className="space-y-2">
                <svg
                  className="mx-auto h-10 w-10 sm:h-12 sm:w-12 text-[#6366F1]"
                  stroke="currentColor"
                  fill="none"
                  viewBox="0 0 48 48"
                >
                  <path
                    d="M28 8H12a4 4 0 00-4 4v20m32-12v8m0 0v8a4 4 0 01-4 4H12a4 4 0 01-4-4v-4m32-4l-3.172-3.172a4 4 0 00-5.656 0L28 28M8 32l9.172-9.172a4 4 0 015.656 0L28 28m0 0l4 4m4-24h8m-4-4v8m-12 4h.02"
                    strokeWidth={2}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
                <div className="text-[#6366F1] text-sm sm:text-base">
                  {files.length > 0 ? (
                    <span className="font-medium">{files.length} file(s) selected</span>
                  ) : isDragActive ? (
                    <span>Drop the files here...</span>
                  ) : (
                    <span>
                      Drag and drop up to 200 files here, or{' '}
                      <span className="text-[#4F46E5] font-medium">click to select</span>
                    </span>
                  )}
                </div>
                <p className="text-xs text-gray-500">PDF or Image files (JPG, PNG, HEIC, WebP) - up to 200</p>
              </div>
            </div>

            {/* Selected Files List */}
            {files.length > 0 && (
              <div className="mt-4">
                <div className={`grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2 ${files.length > 10 ? 'max-h-48 overflow-y-auto' : ''}`}>
                  {files.map((file, i) => {
                    const isImage = file.type.startsWith('image/');
                    const fileExtension = file.name.split('.').pop().toUpperCase();
                    
                    return (
                      <div key={i} className="flex items-center bg-[#6366F1] bg-opacity-10 border border-[#6366F1] border-opacity-20 rounded-lg px-3 py-2 shadow-sm hover:shadow-md transition-all">
                        {isImage ? (
                          <svg className="w-5 h-5 text-[#6366F1] mr-2 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                            <path fillRule="evenodd" d="M4 3a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V5a2 2 0 00-2-2H4zm12 12H4l4-8 3 6 2-4 3 6z" clipRule="evenodd" />
                          </svg>
                        ) : (
                          <svg className="w-5 h-5 text-[#6366F1] mr-2 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                            <path fillRule="evenodd" d="M4 4a2 2 0 012-2h4.586A2 2 0 0112 2.586L15.414 6A2 2 0 0116 7.414V16a2 2 0 01-2 2H6a2 2 0 01-2-2V4zm2 6a1 1 0 011-1h6a1 1 0 110 2H7a1 1 0 01-1-1zm1 3a1 1 0 100 2h6a1 1 0 100-2H7z" clipRule="evenodd" />
                          </svg>
                        )}
                        <span className="text-sm font-medium text-gray-800 truncate flex-1" title={file.name}>
                          {file.name}
                        </span>
                        <span className="ml-2 text-xs text-[#6366F1] bg-white px-2 py-0.5 rounded flex-shrink-0">
                          {fileExtension}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Progress Bar */}
            {processing && (
              <div className="mt-6">
                <div className="bg-gray-200 rounded-full h-3 mb-3">
                  <div
                    className="bg-[#6366F1] h-3 rounded-full transition-all duration-500 ease-out"
                    style={{
                      width: progress.uploadProgress > 0
                        ? `${Math.min(progress.uploadProgress + (100 - progress.uploadProgress) * 0.3, 95)}%`
                        : detailedProgress
                        ? `${Math.round((detailedProgress.completed_files / detailedProgress.total_files) * 100)}%`
                        : '5%'
                    }}
                  ></div>
                </div>
                <div className="flex justify-between items-center text-sm text-gray-600 mb-2">
                  <span className="font-medium">
                    {progress.uploadProgress < 100
                      ? `Uploading files...`
                      : `Azure AI processing`
                    }
                  </span>
                  <span className="text-xs">
                    {progress.uploadProgress < 100
                      ? `${progress.uploadProgress}% uploaded`
                      : ''
                    }
                  </span>
                </div>

                {/* Detailed Progress Information */}
                {detailedProgress && progress.uploadProgress >= 100 && (
                  <div className="mt-4 space-y-2">
                    {detailedProgress.failed_files_list.length > 0 && (
                      <div className="text-sm">
                        <div className="font-medium text-red-600 mb-1">
                          Failed files ({detailedProgress.failed_files_list.length}):
                        </div>
                        <div className="flex flex-wrap gap-1 max-h-20 overflow-y-auto">
                          {detailedProgress.failed_files_list.map((file, index) => (
                            <span key={index} className="inline-flex items-center px-2 py-1 rounded-full text-xs bg-red-100 text-red-800">
                              <svg className="w-3 h-3 mr-1" fill="currentColor" viewBox="0 0 20 20">
                                <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
                              </svg>
                              {file}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                )}

                <div className="text-xs text-gray-500 mb-2">
                  💡 Files are processed sequentially for maximum data safety
                </div>
                <div className="text-xs text-gray-400">
                  {(() => {
                    const perFileSec = files.length <= 10 ? 5.5 : 4.5;
                    let estSec = Math.max(10, Math.min(Math.round(files.length * perFileSec + files.length * 0.5), 120));
                    let estMsg = '';
                    if (estSec < 60) {
                      estMsg = `${estSec}s`;
                    } else {
                      const min = Math.floor(estSec / 60);
                      const sec = estSec % 60;
                      estMsg = sec > 0 ? `${min}m ${sec}s` : `${min}m`;
                    }
                    return `⏳ Estimated time: ${estMsg} for ${files.length} file${files.length > 1 ? 's' : ''}`;
                  })()}
                </div>
              </div>
            )}

            {/* Action Buttons */}
            <div className="mt-6 flex flex-col sm:flex-row gap-3">
              <button
                onClick={processDocument}
                disabled={!files.length || processing}
                className="flex-1 bg-[#0078D4] text-white py-2 px-4 rounded-md hover:bg-[#005A9E] disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors text-sm sm:text-base"
              >
                {processing ? (
                  <span className="flex items-center justify-center">
                    <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    {progress.uploadProgress < 100
                      ? `Uploading ${files.length} file${files.length > 1 ? 's' : ''}...`
                      : `Processing ${files.length} doc${files.length > 1 ? 's' : ''}...`
                    }
                  </span>
                ) : (
                  `Process ${files.length} Document${files.length > 1 ? 's' : ''}`
                )}
              </button>
              <button
                onClick={resetState}
                className="px-4 py-2 text-gray-700 bg-gray-200 rounded-md hover:bg-gray-300 transition-colors text-sm sm:text-base sm:w-auto w-full"
              >
                Reset
              </button>
            </div>

            {/* Camera Capture Option (Mobile Only) */}
            <div className="mt-4 sm:hidden">
              <label className="flex items-center justify-center w-full px-4 py-3 bg-gradient-to-r from-[#6366F1] to-[#4F46E5] text-white rounded-lg cursor-pointer hover:from-[#4F46E5] hover:to-[#6366F1] transition-all shadow-md">
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-5 h-5 mr-2">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6.827 6.175A2.31 2.31 0 015.186 7.23c-.38.054-.757.112-1.134.175C2.999 7.58 2.25 8.507 2.25 9.574V18a2.25 2.25 0 002.25 2.25h15A2.25 2.25 0 0021.75 18V9.574c0-1.067-.75-1.994-1.802-2.169a47.865 47.865 0 00-1.134-.175 2.31 2.31 0 01-1.64-1.055l-.822-1.316a2.192 2.192 0 00-1.736-1.039 48.774 48.774 0 00-5.232 0 2.192 2.192 0 00-1.736 1.039l-.821 1.316z" />
                  <path strokeLinecap="round" strokeLinejoin="round" d="M16.5 12.75a4.5 4.5 0 11-9 0 4.5 4.5 0 019 0zM18.75 10.5h.008v.008h-.008V10.5z" />
                </svg>
                <span className="font-medium">Take Photo of Statement</span>
                <input
                  type="file"
                  accept="image/*"
                  capture="environment"
                  multiple
                  onChange={(e) => {
                    const fileList = Array.from(e.target.files || []);
                    if (fileList.length > 0) {
                      onDrop(fileList);
                    }
                    e.target.value = '';
                  }}
                  className="hidden"
                />
              </label>
              <p className="text-xs text-gray-500 text-center mt-2">
                📸 Use your camera to capture bank statements directly
              </p>
            </div>

            {/* Error Message */}
            {error && (
              <div className="mt-4 p-4 bg-red-50 border border-red-200 rounded-md">
                <div className="flex">
                  <svg className="h-5 w-5 text-red-400" viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                  </svg>
                  <div className="ml-3">
                    <p className="text-sm text-red-800">{error}</p>
                  </div>
                </div>
              </div>
            )}

            {/* Success Result */}
            {result && result.status === 'success' && (
              <div className="mt-8 bg-green-50 border border-green-200 rounded-md px-8 py-6 flex flex-col items-center justify-center">
                <div className="flex flex-col items-center space-y-2 w-full">
                  <div className="flex items-center space-x-2">
                    <svg className="h-5 w-5 text-green-400" viewBox="0 0 20 20" fill="currentColor">
                      <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                    </svg>
                    <span className="text-green-800 font-medium text-base">
                      Processing completed successfully!
                    </span>
                  </div>
                  <div className="text-green-700 text-sm text-center">
                    <p>
                      Total transactions found:{' '}
                      <span className="font-medium">{result.transaction_count}</span>
                    </p>
                    <p>
                      Processing time:{' '}
                      <span className="font-medium">{result.processing_time}s</span>
                    </p>
                  </div>
                  {result.transaction_count > 0 && result.output_file && (
                    <button
                      onClick={() => downloadFile(result.output_file)}
                      className="mt-4 bg-[#0078D4] text-white px-6 py-2 rounded-md text-sm font-semibold shadow hover:bg-[#005A9E] transition-colors flex items-center gap-2"
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth="1.5" stroke="currentColor" className="w-5 h-5 text-white">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5V18a2.25 2.25 0 002.25 2.25h13.5A2.25 2.25 0 0021 18v-1.5M7.5 12l4.5 4.5m0 0l4.5-4.5m-4.5 4.5V3" />
                      </svg>
                      Download CSV
                    </button>
                  )}
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Result Table */}
      {tableData && (
        <ResultTable
          columns={tableData.columns}
          rows={tableData.rows}
          filename={lastFile}
          token={token}
          onUnsavedChange={handleUnsavedChange}
        />
      )}
    </div>
  );
}
