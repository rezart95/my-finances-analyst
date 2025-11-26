/**
 * @fileoverview Selected files list component
 * @author My Finances Analyst Team
 * @version 1.0.0
 */

import React from 'react';

/**
 * SelectedFilesList Component
 * @param {Object} props - Component props
 * @param {Array} props.files - Array of selected files
 * @returns {JSX.Element} Selected files list component
 */
export default function SelectedFilesList({ files }) {
  if (files.length === 0) return null;

  return (
    <div className="mt-4">
      <div className={`grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2 ${files.length > 10 ? 'max-h-48 overflow-y-auto' : ''}`}>
        {files.map((file, i) => {
          const isImage = file.type.startsWith('image/');
          const fileExtension = file.name.split('.').pop().toUpperCase();
          
          return (
            <div key={i} className="flex items-center bg-[#0078D4] bg-opacity-10 border border-[#0078D4] border-opacity-20 rounded-lg px-3 py-2 shadow-sm hover:shadow-md transition-all">
              {isImage ? (
                <svg className="w-5 h-5 text-[#0078D4] mr-2 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M4 3a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V5a2 2 0 00-2-2H4zm12 12H4l4-8 3 6 2-4 3 6z" clipRule="evenodd" />
                </svg>
              ) : (
                <svg className="w-5 h-5 text-[#0078D4] mr-2 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M4 4a2 2 0 012-2h4.586A2 2 0 0112 2.586L15.414 6A2 2 0 0116 7.414V16a2 2 0 01-2 2H6a2 2 0 01-2-2V4zm2 6a1 1 0 011-1h6a1 1 0 110 2H7a1 1 0 01-1-1zm1 3a1 1 0 100 2h6a1 1 0 100-2H7z" clipRule="evenodd" />
                </svg>
              )}
              <span className="text-sm font-medium text-gray-800 truncate flex-1" title={file.name}>
                {file.name}
              </span>
              <span className="ml-2 text-xs text-[#0078D4] bg-white px-2 py-0.5 rounded flex-shrink-0">
                {fileExtension}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
