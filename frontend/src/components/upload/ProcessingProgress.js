/**
 * @fileoverview Processing progress indicator component
 * @author My Finances Auditor Team
 * @version 1.0.0
 */

import React from 'react';

/**
 * ProcessingProgress Component
 * @param {Object} props - Component props
 * @param {Object} props.progress - Progress state object
 * @param {Object} props.detailedProgress - Detailed progress data
 * @param {number} props.filesCount - Total number of files
 * @returns {JSX.Element} Processing progress component
 */
export default function ProcessingProgress({ progress, detailedProgress, filesCount }) {
  const calculateEstimatedTime = () => {
    const perFileSec = filesCount <= 10 ? 5.5 : 4.5;
    let estSec = Math.max(10, Math.min(Math.round(filesCount * perFileSec + filesCount * 0.5), 120));
    let estMsg = '';
    if (estSec < 60) {
      estMsg = `${estSec}s`;
    } else {
      const min = Math.floor(estSec / 60);
      const sec = estSec % 60;
      estMsg = sec > 0 ? `${min}m ${sec}s` : `${min}m`;
    }
    return `⏳ Estimated time: ${estMsg} for ${filesCount} file${filesCount > 1 ? 's' : ''}`;
  };

  const getProgressPercentage = () => {
    if (progress.uploadProgress > 0) {
      return Math.min(progress.uploadProgress + (100 - progress.uploadProgress) * 0.3, 95);
    }
    if (detailedProgress) {
      return Math.round((detailedProgress.completed_files / detailedProgress.total_files) * 100);
    }
    return 5;
  };

  return (
    <div className="mt-6">
      <div className="bg-gray-200 rounded-full h-3 mb-3">
        <div
          className="bg-[#6366F1] h-3 rounded-full transition-all duration-500 ease-out"
          style={{ width: `${getProgressPercentage()}%` }}
        ></div>
      </div>
      <div className="flex justify-between items-center text-sm text-gray-600 mb-2">
        <span className="font-medium">
          {progress.uploadProgress < 100 ? 'Uploading files...' : 'Azure AI processing'}
        </span>
        <span className="text-xs">
          {progress.uploadProgress < 100 ? `${progress.uploadProgress}% uploaded` : ''}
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
        {calculateEstimatedTime()}
      </div>
    </div>
  );
}
