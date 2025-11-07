/**
 * @fileoverview Processing result display component
 * @author My Finances Analyst Team
 * @version 1.0.0
 */

import React from 'react';

/**
 * ProcessingResult Component
 * @param {Object} props - Component props
 * @param {Object} props.result - Processing result data
 * @param {Function} props.onDownload - Download callback function
 * @returns {JSX.Element} Processing result component
 */
export default function ProcessingResult({ result, onDownload }) {
  if (!result || result.status !== 'success') return null;

  return (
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
            onClick={() => onDownload(result.output_file)}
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
  );
}
