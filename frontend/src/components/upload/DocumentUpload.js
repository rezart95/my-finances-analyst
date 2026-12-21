import React, { useEffect, useRef, useState } from 'react';
import api from '../../services/api';
import ResultTable from '../common/ResultTable';
import useDocumentUpload from './useDocumentUpload';
import FileUploadZone from './FileUploadZone';
import SelectedFilesList from './SelectedFilesList';
import ProcessingProgress from './ProcessingProgress';
import CameraCapture from './CameraCapture';
import ErrorMessage from './ErrorMessage';
import Icon from '../ui/Icon';
import { btnPrimary, btnSecondary } from '../ui/buttons';
import { money } from '../dashboard/chartKit';
import { summarize, downloadCsv } from './statement';

const STEPS = [
  ['Add', 'Drop a statement PDF, or photograph each page. Two files at a time.'],
  ['Read', 'Every transaction is read off the page: date, description, type and amount.'],
  ['Check', 'Correct anything misread, then download the transactions as a CSV.'],
];

/** The statement's totals, set on rules: the visitor's payoff and the owner's sanity check. */
function Totals({ columns, rows }) {
  const s = summarize(columns, rows);
  const items = [
    ['Transactions', String(s.count)],
    ['Money in', money(s.moneyIn)],
    ['Money out', money(s.moneyOut)],
    ['Net', `${s.net < 0 ? '−' : '+'}${money(Math.abs(s.net))}`],
  ];
  return (
    <dl className="grid grid-cols-2 border-y border-paper-rule sm:grid-cols-4">
      {items.map(([label, value], i) => (
        <div key={label} className={`py-4 ${i % 2 ? 'pl-4' : ''} ${i > 1 ? 'border-t border-paper-rule sm:border-t-0' : ''} sm:pl-0 ${i ? 'sm:border-l sm:border-paper-rule sm:pl-5' : ''}`}>
          <dt className="text-[11px] uppercase tracking-[0.14em] text-ink-600">{label}</dt>
          <dd className="mt-1 font-figure text-xl text-ink-900">{value}</dd>
        </div>
      ))}
    </dl>
  );
}

/** Review of what was read: header, totals, the transactions and one action bar. */
function Review({ review, edits, canSave, onCellChange, onRevert, onReset, onSaved, onNavigate }) {
  const heading = useRef(null);
  const [save, setSave] = useState({ state: 'idle', message: '' });
  const s = summarize(review.columns, review.rows);

  useEffect(() => {
    window.scrollTo(0, 0);
    heading.current?.focus({ preventScroll: true });
  }, []);

  const saveRows = async () => {
    setSave({ state: 'saving', message: '' });
    try {
      await api.post('/files/save-table', { columns: review.columns, rows: review.rows });
      setSave({ state: 'saved', message: `Saved ${review.rows.length} transactions to your analysis.` });
      onSaved?.();
    } catch (err) {
      setSave({ state: 'error', message: err.response?.data?.detail || 'The transactions could not be saved. Try again.' });
    }
  };

  const ownerCanSave = canSave && !review.sample;
  const note = review.sample
    ? 'A made-up statement: nothing here is saved.'
    : canSave
      ? 'Saved transactions appear in every analysis.'
      : 'This demo account cannot store transactions; download the CSV to keep them.';

  return (
    <section aria-labelledby="review-h">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0">
          <h2 id="review-h" ref={heading} tabIndex={-1} className="scroll-mt-20 text-lg font-semibold tracking-[-0.01em] text-ink-900 outline-none">
            {review.sample ? 'Sample statement' : 'Statement read'}
          </h2>
          <p className="mt-1 break-words text-sm text-ink-600">
            {review.name}
            {s.from && (
              <>
                {' · '}
                <span className="font-figure text-xs">{s.from === s.to ? s.from : `${s.from} to ${s.to}`}</span>
              </>
            )}
            {review.seconds != null && (
              <>
                {' · read in '}
                <span className="font-figure text-xs">{review.seconds}s</span>
              </>
            )}
          </p>
        </div>
        <button type="button" onClick={onReset} className={`${btnSecondary} flex-none`}>
          <Icon name="scan" size={18} />
          Scan another
        </button>
      </div>

      <div className="mt-5">
        <Totals columns={review.columns} rows={review.rows} />
      </div>

      <p className="mb-3 mt-6 text-sm text-ink-600">
        <span className="sm:hidden">Tap</span>
        <span className="hidden sm:inline">Click</span> any value to correct it. {note}
      </p>
      <ResultTable columns={review.columns} rows={review.rows} original={review.original} onCellChange={onCellChange} onRevert={onRevert} />

      <div className="sticky bottom-16 z-20 mt-4 flex flex-wrap items-center justify-between gap-x-4 gap-y-2 border-t border-paper-rule bg-paper py-3 lg:bottom-0">
        <p id="save-note" className={`text-sm ${save.state === 'error' ? 'text-signal-dark' : 'text-ink-700'}`} role={save.state === 'error' ? 'alert' : undefined} aria-live="polite">
          {save.message || (edits > 0 ? (
            <>
              <span className="font-figure font-semibold text-ink-900">{edits}</span> {edits === 1 ? 'correction' : 'corrections'}
            </>
          ) : null)}
        </p>
        <div className="flex w-full gap-2 sm:w-auto [&>*]:flex-1 sm:[&>*]:flex-none">
          {save.state === 'saved' && (
            <button type="button" onClick={() => onNavigate?.('overview')} className={btnSecondary}>
              Open the analysis
            </button>
          )}
          <button
            type="button"
            onClick={() => downloadCsv(review.columns, review.rows, review.name.split(', ')[0])}
            className={ownerCanSave ? btnSecondary : btnPrimary}
          >
            <Icon name="download" size={18} /> Download CSV
          </button>
          {ownerCanSave && (
            <button type="button" onClick={saveRows} disabled={save.state === 'saving' || save.state === 'saved'} className={btnPrimary} aria-describedby="save-note">
              {save.state === 'saving' ? 'Saving…' : save.state === 'saved' ? 'Saved' : 'Save to my transactions'}
            </button>
          )}
        </div>
      </div>
    </section>
  );
}

/**
 * The Scan page in three states: add a statement (with how it works and a
 * sample to try), the read in progress, then the review of what was read,
 * which takes over the page.
 */
export default function DocumentUpload({ canSave = false, onSaved, onNavigate }) {
  const scan = useDocumentUpload();
  const { files, processing, review } = scan;
  const n = files.length;

  if (review) {
    return (
      <Review
        review={review}
        edits={scan.edits}
        canSave={canSave}
        onCellChange={scan.setCell}
        onRevert={scan.revertCell}
        onReset={scan.resetState}
        onSaved={onSaved}
        onNavigate={onNavigate}
      />
    );
  }

  return (
    <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_18rem] lg:gap-14">
      <div className="min-w-0">
        {processing ? (
          <ProcessingProgress uploadProgress={scan.uploadProgress} files={files} />
        ) : (
          <>
            <CameraCapture onCapture={scan.onDrop} />
            <FileUploadZone getRootProps={scan.getRootProps} getInputProps={scan.getInputProps} isDragActive={scan.isDragActive} filesCount={n} />
            <SelectedFilesList files={files} />
            <div className="mt-6 flex flex-col gap-3 sm:flex-row">
              <button type="button" onClick={scan.processDocument} disabled={!n} className={`${btnPrimary} sm:min-w-[12rem]`}>
                <Icon name="scan" size={18} />
                {n > 1 ? `Read ${n} statements` : 'Read statement'}
              </button>
              {n > 0 && (
                <button type="button" onClick={scan.resetState} className={btnSecondary}>
                  Clear
                </button>
              )}
            </div>
          </>
        )}
        <ErrorMessage error={scan.error} />
      </div>

      {!processing && (
        <aside aria-labelledby="how-h">
          <div className="mb-8 border-b border-paper-rule pb-6">
            <p className="text-sm font-semibold text-ink-900">No statement to hand?</p>
            <p className="mt-0.5 text-sm leading-relaxed text-ink-600">Open a made-up one and try the checking step. Nothing is sent.</p>
            <button type="button" onClick={scan.loadSample} className={`${btnSecondary} mt-3 w-full`}>
              <Icon name="table" size={18} />
              Try a sample statement
            </button>
          </div>
          <h2 id="how-h" className="text-base font-semibold text-ink-900">
            How it works
          </h2>
          <ol className="mt-3 divide-y divide-paper-rule border-y border-paper-rule">
            {STEPS.map(([t, d], i) => (
              <li key={t} className="flex gap-3 py-3.5">
                <span className="font-figure text-[11px] leading-6 text-ink-500">{i + 1}</span>
                <div>
                  <p className="text-sm font-semibold text-ink-900">{t}</p>
                  <p className="mt-0.5 text-sm leading-relaxed text-ink-600">{d}</p>
                </div>
              </li>
            ))}
          </ol>
          {!canSave && (
            <p className="mt-4 text-sm leading-relaxed text-ink-600">
              This demo reads up to <span className="font-figure text-ink-900">10</span> files a day per account and never stores what it reads.
            </p>
          )}
        </aside>
      )}
    </div>
  );
}
