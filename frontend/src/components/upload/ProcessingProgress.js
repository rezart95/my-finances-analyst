import React from 'react';

const estimate = (n) => {
  const perFile = n <= 10 ? 5.5 : 4.5;
  const sec = Math.max(10, Math.min(Math.round(n * perFile + n * 0.5), 120));
  if (sec < 60) return `${sec}s`;
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return s > 0 ? `${m}m ${s}s` : `${m}m`;
};

/** Upload then read progress, with a coral read bar on a paper track. */
export default function ProcessingProgress({ progress, detailedProgress, filesCount }) {
  const uploading = progress.uploadProgress < 100;
  let pct = 5;
  if (progress.uploadProgress > 0) pct = Math.min(progress.uploadProgress + (100 - progress.uploadProgress) * 0.3, 95);
  else if (detailedProgress) pct = Math.round((detailedProgress.completed_files / detailedProgress.total_files) * 100);
  const failed = detailedProgress?.failed_files_list || [];

  return (
    <div className="mt-6" role="status" aria-live="polite">
      <div className="flex items-baseline justify-between text-sm">
        <span className="font-medium text-ink-800">{uploading ? 'Uploading' : 'Reading transactions'}</span>
        <span className="font-figure text-[11px] text-ink-600">
          {uploading ? `${progress.uploadProgress}%` : `about ${estimate(filesCount)}`}
        </span>
      </div>
      <div
        className="mt-2 h-1.5 bg-paper-rule"
        role="progressbar"
        aria-valuenow={Math.round(pct)}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label="Processing progress"
      >
        <div className="h-full bg-signal transition-[width] duration-500 ease-out" style={{ width: `${pct}%` }} />
      </div>
      <p className="mt-2 text-xs text-ink-500">Files are read one at a time so nothing is lost.</p>

      {failed.length > 0 && !uploading && (
        <div className="mt-4 border border-signal/60 bg-signal-tint/40 px-3 py-2">
          <p className="text-sm font-medium text-ink-900">
            <span className="font-figure">{failed.length}</span> {failed.length === 1 ? 'file' : 'files'} could not be read
          </p>
          <ul className="mt-1 max-h-24 overflow-y-auto text-xs text-ink-700">
            {failed.map((f) => (
              <li key={f} className="truncate">{f}</li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
