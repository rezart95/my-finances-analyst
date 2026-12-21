import React, { useEffect, useState } from 'react';

/**
 * The read in progress, told honestly: real upload percent while sending, then
 * a coral read line sweeping a page and the seconds actually elapsed (the
 * Azure read reports no progress of its own). Static under reduced motion.
 */
export default function ProcessingProgress({ uploadProgress, files }) {
  const [seconds, setSeconds] = useState(0);
  useEffect(() => {
    const t = setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => clearInterval(t);
  }, []);
  // Tiny files may report no upload progress at all; only show sending while it is measurable.
  const sending = uploadProgress > 0 && uploadProgress < 100;
  const names = files.map((f) => f.name).join(', ');

  return (
    <div className="flex items-center gap-6 border border-paper-rule bg-white px-6 py-8 sm:px-8" role="status" aria-live="polite">
      <div aria-hidden className="relative h-24 w-[4.5rem] flex-none overflow-hidden border border-paper-rule bg-paper-light px-2.5 py-3">
        {[90, 70, 82, 60, 76, 52, 68].map((w, i) => (
          <span key={i} className="mb-2 block h-[3px] bg-ink-200" style={{ width: `${w}%` }} />
        ))}
        {!sending && <span className="absolute inset-x-0 top-0 h-0.5 animate-[pageread_1.8s_ease-in-out_infinite] bg-signal" />}
      </div>
      <div className="min-w-0 flex-1">
        <p className="text-[15px] font-semibold text-ink-900">{sending ? 'Sending' : 'Reading transactions'}</p>
        <p className="mt-0.5 truncate text-sm text-ink-600" title={names}>{names}</p>
        {sending ? (
          <div className="mt-3 h-1.5 bg-paper-rule" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={uploadProgress} aria-label="Sending">
            <div className="h-full bg-signal transition-[width] duration-300 ease-out" style={{ width: `${uploadProgress}%` }} />
          </div>
        ) : (
          <p className="mt-3 text-sm text-ink-600">
            <span className="font-figure text-ink-900">{seconds}s</span> so far · a page usually takes 10 to 30 seconds
          </p>
        )}
      </div>
    </div>
  );
}
