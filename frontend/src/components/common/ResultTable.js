import React, { useEffect, useState } from 'react';
import api from '../../services/api';
import { btnPrimary } from '../ui/buttons';

/**
 * The extracted transactions as an editable ledger. Any cell can be
 * corrected in place. Only accounts allowed to store data (canSave, enforced
 * again by the backend) can save; everyone else sees why the control is off.
 */
export default function ResultTable({ columns, rows: initialRows, filename, canSave = false, onSaved }) {
  const [rows, setRows] = useState(initialRows);
  const [editing, setEditing] = useState({ row: null, col: null });
  const [edited, setEdited] = useState(0);
  const [save, setSave] = useState({ state: 'idle', message: '' });

  useEffect(() => {
    setRows(initialRows);
    setEdited(0);
    setSave({ state: 'idle', message: '' });
  }, [initialRows]);

  const saveRows = async () => {
    setSave({ state: 'saving', message: '' });
    try {
      await api.post('/files/save-table', { columns, rows });
      setSave({ state: 'saved', message: `Saved ${rows.length} transactions to your analysis.` });
      onSaved?.();
    } catch (err) {
      setSave({ state: 'error', message: err.response?.data?.detail || 'The transactions could not be saved. Try again.' });
    }
  };

  const change = (e, r, c) => {
    const value = e.target.value;
    setRows((prev) => prev.map((row, i) => (i === r ? row.map((cell, j) => (j === c ? value : cell)) : row)));
  };
  const stop = () => setEditing({ row: null, col: null });

  return (
    <section className="mt-12 border-t border-paper-rule pt-6" aria-labelledby="result-h">
      <div className="flex flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between">
        <h2 id="result-h" className="text-lg font-semibold tracking-[-0.01em] text-ink-900">
          Extracted transactions
        </h2>
        <p className="font-figure text-[11px] text-ink-500">
          {rows.length} rows{filename ? ` · ${filename}` : ''}
        </p>
      </div>
      <p className="mt-1 text-sm text-ink-600">Tap any cell to correct it.</p>

      <div className="mt-4 max-h-[70vh] overflow-auto border border-paper-rule bg-paper-light" tabIndex={0} role="region" aria-labelledby="result-h">
        <table className="w-full min-w-max border-collapse text-left">
          <thead className="sticky top-0 z-10">
            <tr className="border-b border-paper-rule bg-paper-light">
              {columns.map((col) => (
                <th key={col} scope="col" className="whitespace-nowrap px-3 py-2.5 text-[11px] font-normal uppercase tracking-[0.14em] text-ink-600">
                  {col}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row, i) => (
              <tr key={i} className="border-b border-paper-rule last:border-b-0 hover:bg-paper-light">
                {row.map((cell, j) => (
                  <td key={j} className="max-w-[16rem] px-3 py-2 text-sm text-ink-800">
                    {editing.row === i && editing.col === j ? (
                      <input
                        className="w-full min-w-[8rem] border border-ink-600 bg-white px-2 py-1 text-sm text-ink-900 outline-none"
                        value={cell || ''}
                        autoFocus
                        aria-label={`${columns[j]}, row ${i + 1}`}
                        onChange={(e) => change(e, i, j)}
                        onBlur={() => {
                          if (cell !== initialRows[i]?.[j]) setEdited((n) => n + 1);
                          stop();
                        }}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === 'Escape') stop();
                        }}
                      />
                    ) : (
                      <button
                        type="button"
                        onClick={() => setEditing({ row: i, col: j })}
                        className="block w-full truncate text-left"
                        title={cell || 'Empty, tap to fill in'}
                      >
                        {cell || <span className="text-ink-300">—</span>}
                      </button>
                    )}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="mt-4 flex flex-col gap-2 sm:flex-row sm:items-center sm:gap-4">
        <button
          type="button"
          onClick={saveRows}
          disabled={!canSave || save.state === 'saving' || save.state === 'saved'}
          className={btnPrimary}
          aria-describedby="save-note"
        >
          {save.state === 'saving' ? 'Saving…' : 'Save to my transactions'}
        </button>
        <p id="save-note" className="text-xs text-ink-500" role={save.state === 'error' ? 'alert' : undefined} aria-live="polite">
          {canSave
            ? save.message || 'Saved transactions appear in every analysis.'
            : `Saving is turned off in this demo${edited > 0 ? '. Your edits stay on this page until you leave it.' : '.'}`}
        </p>
      </div>
    </section>
  );
}
