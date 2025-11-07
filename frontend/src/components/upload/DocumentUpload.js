/**
 * @fileoverview Document upload component for PDF bank statement processing
 * @author My Finances Analyst Team
 * @version 1.0.0
 */

import React, { useState } from 'react';
import ResultTable from '../../ResultTable';
import useDocumentUpload from './useDocumentUpload';
import FileUploadZone from './FileUploadZone';
import SelectedFilesList from './SelectedFilesList';
import ProcessingProgress from './ProcessingProgress';
import CameraCapture from './CameraCapture';
import ProcessingResult from './ProcessingResult';
import ErrorMessage from './ErrorMessage';

/**
 * DocumentUpload Component
 * @returns {JSX.Element} Document upload component
 */
export default function DocumentUpload() {
  const [collapsed, setCollapsed] = useState(false);
  const [unsavedChanges, setUnsavedChanges] = useState(false);

  const {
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
  } = useDocumentUpload();

  const handleUnsavedChange = (hasUnsavedChanges) => {
    setUnsavedChanges(hasUnsavedChanges);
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
            <FileUploadZone
              getRootProps={getRootProps}
              getInputProps={getInputProps}
              isDragActive={isDragActive}
              filesCount={files.length}
            />

            {/* Selected Files List */}
            <SelectedFilesList files={files} />

            {/* Progress Bar */}
            {processing && (
              <ProcessingProgress
                progress={progress}
                detailedProgress={detailedProgress}
                filesCount={files.length}
              />
            )}

            {/* Camera Capture Option (Mobile Only) */}
            <CameraCapture onCapture={onDrop} />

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

            {/* Error Message */}
            <ErrorMessage error={error} />

            {/* Success Result */}
            <ProcessingResult result={result} onDownload={downloadFile} />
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
