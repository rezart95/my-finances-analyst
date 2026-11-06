import React from 'react';
import ScanMark from '../brand/ScanMark';

/**
 * Loading state in the brand's own terms: the scan mark with one coral read
 * line passing over it. Static under reduced motion.
 */
export default function LoadingSpinner({ message = 'Loading', fullScreen = false }) {
  return (
    <div
      className={`sp-surface flex flex-col items-center justify-center gap-4 ${
        fullScreen ? 'fixed inset-0 z-50 bg-ink-800' : 'py-16'
      }`}
      role="status"
      aria-live="polite"
    >
      <div className="relative overflow-hidden">
        <ScanMark size={56} tile tileColor="#162A5E" title="" />
        <span aria-hidden className="absolute inset-x-1 top-0 h-0.5 animate-[loadscan_1.4s_ease-in-out_infinite] bg-signal" />
      </div>
      <p className={`text-sm ${fullScreen ? 'text-ink-200' : 'text-ink-600'}`}>{message}</p>
    </div>
  );
}
