import React, { useState } from 'react';
import Icon from '../ui/Icon';
import { money } from '../dashboard/chartKit';
import { keyColumns, amountIndex, parseAmount } from '../upload/statement';

const titleCase = (s) =>
  (s.charAt(0) + s.slice(1).toLowerCase().replace(/_/g, ' ')).replace(/\b(atm|blik)\b/gi, (w) => w.toUpperCase());
const showAmount = (v) => {
  const n = parseAmount(v);
  return Number.isNaN(n) ? v : `${n < 0 ? '−' : '+'}${money(Math.abs(n))}`;
};

/**
 * One value of the statement, corrected in place. Enter keeps the change, Esc
 * puts back what was there before; a corrected value is washed in ink and can
 * be undone on its own.
 */
function Cell({ value, original, label, onChange, onRevert, display = (v) => v, className = '', align = 'left' }) {
  const [start, setStart] = useState(null); // value when editing began; null when not editing
  const edited = (value ?? '') !== (original ?? '');

  if (start !== null) {
    return (
      <input
        className={`min-h-[44px] w-full min-w-[7rem] border sm:min-h-[32px] border-ink-600 bg-white px-2 text-sm text-ink-900 outline-none ${align === 'right' ? 'text-right font-figure' : ''}`}
        value={value ?? ''}
        autoFocus
        aria-label={label}
        onChange={(e) => onChange(e.target.value)}
        onBlur={() => setStart(null)}
        onKeyDown={(e) => {
          if (e.key === 'Enter') setStart(null);
          if (e.key === 'Escape') {
            onChange(start);
            setStart(null);
          }
        }}
      />
    );
  }

  return (
    <span className={`flex items-start gap-1 ${align === 'right' ? 'justify-end' : ''}`}>
      <button
        type="button"
        onClick={() => setStart(value ?? '')}
        aria-label={`${label}: ${value || 'empty'}. Edit`}
        className={`min-h-[44px] min-w-0 break-words px-1 py-2.5 text-left sm:min-h-[32px] sm:py-1.5 transition-colors duration-150 hover:bg-signal-tint/60 ${
          edited ? 'bg-ink-100' : ''
        } ${align === 'right' ? 'text-right' : ''} ${className}`}
      >
        {value ? display(value) : <span className="text-ink-300">—</span>}
      </button>
      {edited && (
        <button
          type="button"
          onClick={onRevert}
          title={`Undo: ${original || 'empty'}`}
          aria-label={`Undo correction to ${label}, back to ${original || 'empty'}`}
          className="flex min-h-[44px] w-8 flex-none items-center justify-center sm:min-h-[32px] text-ink-500 hover:bg-ink-100 hover:text-ink-900"
        >
          <Icon name="refresh" size={15} />
        </button>
      )}
    </span>
  );
}

/** Every field the main view leaves out, as a ruled list of editable values. */
function Details({ columns, row, original, shown, r, onCellChange, onRevert }) {
  return (
    <dl className="grid gap-x-8 sm:grid-cols-2 lg:grid-cols-3">
      {columns.map((col, c) =>
        shown.includes(c) ? null : (
          <div key={col} className="border-b border-paper-rule py-1">
            <dt className="pt-1.5 text-[11px] uppercase tracking-[0.14em] text-ink-600">{titleCase(col)}</dt>
            <dd className="text-sm text-ink-800">
              <Cell value={row[c]} original={original[c]} label={`${titleCase(col)}, transaction ${r + 1}`} onChange={(v) => onCellChange(r, c, v)} onRevert={() => onRevert(r, c)} />
            </dd>
          </div>
        ),
      )}
    </dl>
  );
}

/**
 * The extracted transactions for review: date, description, type and amount
 * up front (nothing cut off), every other field one tap away. A table from sm,
 * one card per transaction on a phone.
 */
export default function ResultTable({ columns, rows, original, onCellChange, onRevert }) {
  const [open, setOpen] = useState(() => new Set());
  const key = keyColumns(columns);
  const toggle = (r) => setOpen((prev) => {
    const next = new Set(prev);
    next.has(r) ? next.delete(r) : next.add(r);
    return next;
  });

  const parts = (row, r) => {
    const a = amountIndex(row, key);
    const cell = (c, extra = {}) => (
      <Cell value={row[c]} original={original[r][c]} label={`${titleCase(columns[c])}, transaction ${r + 1}`} onChange={(v) => onCellChange(r, c, v)} onRevert={() => onRevert(r, c)} {...extra} />
    );
    const n = parseAmount(row[a]);
    return {
      shown: [key.date, key.description, key.beneficiary, key.type, a].filter((c) => c >= 0),
      date: key.date >= 0 ? cell(key.date, { className: 'font-figure text-xs text-ink-900' }) : null,
      description: key.description >= 0 ? cell(key.description, { className: 'text-sm text-ink-900' }) : null,
      beneficiary: key.beneficiary >= 0 && (row[key.beneficiary] || original[r][key.beneficiary])
        ? cell(key.beneficiary, { className: 'text-xs text-ink-600' }) : null,
      type: key.type >= 0 ? cell(key.type, { className: 'text-xs text-ink-600', display: titleCase }) : null,
      amount: a >= 0 ? cell(a, { align: 'right', display: showAmount, className: `font-figure text-xs ${n > 0 ? 'text-ink-900 font-medium' : 'text-ink-800'}` }) : null,
    };
  };

  const detailsButton = (r) => (
    <button
      type="button"
      onClick={() => toggle(r)}
      aria-expanded={open.has(r)}
      className="inline-flex min-h-[44px] items-center px-2 text-xs sm:min-h-[32px] font-semibold text-ink-700 underline decoration-ink-300 underline-offset-[0.22em] hover:text-ink-900"
    >
      {open.has(r) ? 'Hide' : 'Details'}
    </button>
  );

  return (
    <>
      {/* Phone: one ruled card per transaction. */}
      <ul className="divide-y divide-paper-rule border-y border-paper-rule bg-paper-light sm:hidden">
        {rows.map((row, r) => {
          const p = parts(row, r);
          return (
            <li key={r} className="px-3 py-2">
              <div className="flex items-start justify-between gap-3">
                {p.date}
                {p.amount}
              </div>
              {p.description}
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  {p.beneficiary}
                  {p.type}
                </div>
                {detailsButton(r)}
              </div>
              {open.has(r) && (
                <div className="mt-1 border-t border-paper-rule pt-1">
                  <Details columns={columns} row={row} original={original[r]} shown={p.shown} r={r} onCellChange={onCellChange} onRevert={onRevert} />
                </div>
              )}
            </li>
          );
        })}
      </ul>

      {/* From sm: the ledger table, the date pinned while it scrolls. */}
      <div className="hidden overflow-x-auto border border-paper-rule bg-paper-light sm:block" tabIndex={0} role="region" aria-label="Transactions">
        <table className="w-full border-collapse text-left">
          <thead>
            <tr className="border-b border-paper-rule bg-ink-100/50">
              {['Date', 'Description', 'Type', 'Amount', ''].map((h, i) => (
                <th
                  key={h || 'more'}
                  scope="col"
                  className={`whitespace-nowrap px-3 py-2.5 text-[11px] font-normal uppercase tracking-[0.14em] text-ink-600 ${i === 0 ? 'sticky left-0 z-10 bg-ink-100' : ''} ${i === 3 ? 'text-right' : ''}`}
                >
                  {h || <span className="sr-only">More fields</span>}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row, r) => {
              const p = parts(row, r);
              return (
                <React.Fragment key={r}>
                  <tr className="group border-b border-paper-rule align-top last:border-b-0">
                    <td className="sticky left-0 z-10 w-[7.5rem] bg-paper-light px-2 group-hover:bg-ink-100">{p.date}</td>
                    <td className="min-w-[16rem] px-2 group-hover:bg-ink-100/60">
                      {p.description}
                      {p.beneficiary}
                    </td>
                    <td className="w-[10rem] px-2 group-hover:bg-ink-100/60">{p.type}</td>
                    <td className="w-[9rem] px-2 group-hover:bg-ink-100/60">{p.amount}</td>
                    <td className="w-16 px-1 text-right group-hover:bg-ink-100/60">{detailsButton(r)}</td>
                  </tr>
                  {open.has(r) && (
                    <tr className="border-b border-paper-rule bg-white">
                      <td colSpan={5} className="px-4 pb-3 pt-1">
                        <Details columns={columns} row={row} original={original[r]} shown={p.shown} r={r} onCellChange={onCellChange} onRevert={onRevert} />
                      </td>
                    </tr>
                  )}
                </React.Fragment>
              );
            })}
          </tbody>
        </table>
      </div>
    </>
  );
}
