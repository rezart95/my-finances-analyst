import React from 'react';
import Icon from '../ui/Icon';

const size = (b) => (b >= 1048576 ? `${(b / 1048576).toFixed(1)} MB` : `${Math.max(1, Math.round(b / 1024))} KB`);

/** Selected files as ruled rows: type icon, name, extension, size. */
export default function SelectedFilesList({ files }) {
  if (files.length === 0) return null;
  return (
    <div className="mt-6">
      <p className="text-[11px] uppercase tracking-[0.14em] text-ink-600">
        Selected <span className="font-figure">{files.length}</span>
      </p>
      <ul className={`mt-2 divide-y divide-paper-rule border-y border-paper-rule ${files.length > 6 ? 'max-h-64 overflow-y-auto' : ''}`}>
        {files.map((file, i) => (
          <li key={`${file.name}-${i}`} className="flex items-center gap-3 py-2.5">
            <Icon name={file.type.startsWith('image/') ? 'image' : 'file'} size={18} className="text-ink-500" />
            <span className="min-w-0 flex-1 truncate text-sm text-ink-800" title={file.name}>
              {file.name}
            </span>
            <span className="font-figure text-[10px] uppercase tracking-[0.1em] text-ink-500">{file.name.split('.').pop()}</span>
            <span className="w-16 text-right font-figure text-[11px] text-ink-600">{size(file.size)}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
