import React from 'react';
import Icon from '../ui/Icon';

/** Scan-corner brackets framing the drop area, echoing the logo. */
function Corners({ active }) {
  const c = active ? 'border-signal' : 'border-ink-400 group-hover:border-ink-600';
  const base = `pointer-events-none absolute h-6 w-6 transition-colors duration-150 ${c}`;
  return (
    <>
      <span aria-hidden className={`${base} left-0 top-0 border-l-2 border-t-2`} />
      <span aria-hidden className={`${base} right-0 top-0 border-r-2 border-t-2`} />
      <span aria-hidden className={`${base} bottom-0 right-0 border-b-2 border-r-2`} />
      <span aria-hidden className={`${base} bottom-0 left-0 border-b-2 border-l-2`} />
    </>
  );
}

export default function FileUploadZone({ getRootProps, getInputProps, isDragActive, filesCount }) {
  return (
    <div
      {...getRootProps({
        className: `group relative flex cursor-pointer flex-col items-center justify-center gap-3 px-6 py-12 text-center transition-colors duration-150 sm:py-16 ${
          isDragActive ? 'bg-signal-tint/50' : 'bg-white hover:bg-paper-light'
        }`,
        'aria-label': 'Choose statement files to upload',
      })}
    >
      <input {...getInputProps()} />
      <Corners active={isDragActive} />
      <span className={isDragActive ? 'text-signal-dark' : 'text-ink-600'}>
        <Icon name="file" size={32} />
      </span>
      <p className="text-[15px] text-ink-800">
        {isDragActive ? (
          'Drop to add these files'
        ) : filesCount > 0 ? (
          <>
            <span className="font-figure">{filesCount}</span> {filesCount === 1 ? 'file' : 'files'} ready. Drop more to replace them.
          </>
        ) : (
          <>
            Drop statements here, or <span className="font-semibold text-ink-900 underline decoration-ink-300 underline-offset-[0.22em]">browse files</span>
          </>
        )}
      </p>
      <p className="text-xs text-ink-500">Bank Millennium statements in Polish · PDF, JPG, PNG or HEIC · up to 2 files</p>
    </div>
  );
}
