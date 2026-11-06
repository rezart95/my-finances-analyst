import React from 'react';
import ResultTable from '../common/ResultTable';
import useDocumentUpload from './useDocumentUpload';
import FileUploadZone from './FileUploadZone';
import SelectedFilesList from './SelectedFilesList';
import ProcessingProgress from './ProcessingProgress';
import CameraCapture from './CameraCapture';
import ProcessingResult from './ProcessingResult';
import ErrorMessage from './ErrorMessage';
import Icon from '../ui/Icon';
import { btnPrimary, btnSecondary } from '../ui/buttons';

const STEPS = [
  ['Add', 'Photograph each page or drop the PDF. Several statements can go in at once.'],
  ['Read', 'Every transaction is read off the page: date, type, amount and description.'],
  ['Check', 'Review the extracted table, then download the transactions as a CSV.'],
];

export default function DocumentUpload() {
  const {
    files,
    processing,
    result,
    error,
    progress,
    detailedProgress,
    tableData,
    lastFile,
    token,
    getRootProps,
    getInputProps,
    isDragActive,
    onDrop,
    processDocument,
    downloadFile,
    resetState,
  } = useDocumentUpload();

  const n = files.length;
  const label = processing
    ? progress.uploadProgress < 100
      ? 'Uploading…'
      : 'Reading…'
    : n > 1
      ? `Read ${n} statements`
      : 'Read statement';

  return (
    <div>
      <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_18rem] lg:gap-14">
        <div className="min-w-0">
          <CameraCapture onCapture={onDrop} />
          <FileUploadZone getRootProps={getRootProps} getInputProps={getInputProps} isDragActive={isDragActive} filesCount={n} />
          <SelectedFilesList files={files} />
          {processing && <ProcessingProgress progress={progress} detailedProgress={detailedProgress} filesCount={n} />}

          <div className="mt-6 flex flex-col gap-3 sm:flex-row">
            <button type="button" onClick={processDocument} disabled={!n || processing} className={`${btnPrimary} sm:min-w-[12rem]`}>
              {!processing && <Icon name="scan" size={18} />}
              {label}
            </button>
            {(n > 0 || result || error) && (
              <button type="button" onClick={resetState} disabled={processing} className={btnSecondary}>
                Clear
              </button>
            )}
          </div>

          <ErrorMessage error={error} />
          <ProcessingResult result={result} onDownload={downloadFile} />
        </div>

        <aside aria-labelledby="how-h">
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
          <p className="mt-3 text-xs leading-relaxed text-ink-500">Built for Bank Millennium statements in Polish.</p>
        </aside>
      </div>

      {tableData && <ResultTable columns={tableData.columns} rows={tableData.rows} filename={lastFile} token={token} />}
    </div>
  );
}
