/**
 * @fileoverview Loading spinner component with customizable styles
 * @author My Finances Analyst Team
 * @version 1.0.0
 */

import React from 'react';

/**
 * Loading Spinner Component
 * @param {Object} props - Component props
 * @param {string} [props.size='medium'] - Spinner size ('small', 'medium', 'large')
 * @param {string} [props.color='#6366F1'] - Spinner color
 * @param {string} [props.message] - Loading message to display
 * @param {boolean} [props.fullScreen=false] - Whether to render as full screen overlay
 * @returns {JSX.Element} Loading spinner component
 */
export default function LoadingSpinner({ 
  size = 'medium', 
  color = '#6366F1', 
  message,
  fullScreen = false 
}) {
  const sizeClasses = {
    small: 'w-6 h-6',
    medium: 'w-8 h-8',
    large: 'w-12 h-12'
  };

  const containerClasses = fullScreen 
    ? 'fixed inset-0 bg-white bg-opacity-75 flex items-center justify-center z-50'
    : 'flex flex-col items-center justify-center p-8';

  return (
    <div className={containerClasses}>
      <div className="flex flex-col items-center space-y-4">
        <svg
          className={`animate-spin ${sizeClasses[size]}`}
          xmlns="http://www.w3.org/2000/svg"
          fill="none"
          viewBox="0 0 24 24"
        >
          <circle
            className="opacity-25"
            cx="12"
            cy="12"
            r="10"
            stroke={color}
            strokeWidth="4"
          />
          <path
            className="opacity-75"
            fill={color}
            d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
          />
        </svg>
        {message && (
          <p className="text-gray-600 text-sm font-medium animate-pulse">
            {message}
          </p>
        )}
      </div>
    </div>
  );
}
