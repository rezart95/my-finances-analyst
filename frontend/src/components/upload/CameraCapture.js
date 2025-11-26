/**
 * @fileoverview Camera capture component for mobile devices
 * @author My Finances Analyst Team
 * @version 1.0.0
 */

import React from 'react';

/**
 * CameraCapture Component
 * @param {Object} props - Component props
 * @param {Function} props.onCapture - Callback function when files are captured
 * @returns {JSX.Element} Camera capture component
 */
export default function CameraCapture({ onCapture }) {
  const handleFileChange = (e) => {
    const fileList = Array.from(e.target.files || []);
    if (fileList.length > 0) {
      onCapture(fileList);
    }
    e.target.value = '';
  };

  return (
    <div className="mt-6 sm:hidden">
      <label className="flex items-center justify-center w-full px-4 py-3 bg-gradient-to-r from-[#0078D4] to-[#005A9E] text-white rounded-lg cursor-pointer hover:from-[#005A9E] hover:to-[#0078D4] transition-all shadow-md">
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
          onChange={handleFileChange}
          className="hidden"
        />
      </label>
      <p className="text-xs text-gray-500 text-center mt-2">
        📸 Use your camera to capture bank statements directly
      </p>
    </div>
  );
}
