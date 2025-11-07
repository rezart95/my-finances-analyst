/**
 * @fileoverview File upload dropzone component
 * @author My Finances Analyst Team
 * @version 1.0.0
 */

import React from 'react';

/**
 * FileUploadZone Component
 * @param {Object} props - Component props
 * @param {Function} props.getRootProps - Dropzone root props
 * @param {Function} props.getInputProps - Dropzone input props
 * @param {boolean} props.isDragActive - Whether files are being dragged
 * @param {number} props.filesCount - Number of selected files
 * @returns {JSX.Element} File upload zone component
 */
export default function FileUploadZone({ getRootProps, getInputProps, isDragActive, filesCount }) {
  return (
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
          {filesCount > 0 ? (
            <span className="font-medium">{filesCount} file(s) selected</span>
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
  );
}
