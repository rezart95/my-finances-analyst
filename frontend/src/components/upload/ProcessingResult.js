import React from 'react';
import Icon from '../ui/Icon';
import { btnPrimary } from '../ui/buttons';

/** Completion summary: what was read, how long it took, and the export. */
export default function ProcessingResult({ result, onDownload }) {
  if (!result || result.status !== 'success') return null;
  const canDownload = result.transaction_count > 0 && result.output_file;

  return (
    <div className="mt-8 border-y border-paper-rule py-6" role="status">
      <div className="flex items-center gap-2 text-ink-900">
        <Icon name="check" size={20} />
        <h2 className="text-base font-semibold">Statement read</h2>
      </div>
      <dl className="mt-4 grid grid-cols-2 gap-4 sm:max-w-sm">
        <div>
          <dt className="text-[11px] uppercase tracking-[0.14em] text-ink-600">Transactions</dt>
          <dd className="mt-1 font-figure text-xl text-ink-900">{result.transaction_count}</dd>
        </div>
        <div>
          <dt className="text-[11px] uppercase tracking-[0.14em] text-ink-600">Time</dt>
          <dd className="mt-1 font-figure text-xl text-ink-900">{result.processing_time}s</dd>
        </div>
      </dl>
      {canDownload && (
        <button type="button" onClick={() => onDownload(result.output_file)} className={`${btnPrimary} mt-5 w-full sm:w-auto`}>
          <Icon name="download" size={18} /> Download CSV
        </button>
      )}
    </div>
  );
}
