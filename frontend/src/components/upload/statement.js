/**
 * Reading the extracted table: which columns carry the date, words and money,
 * the statement's totals, and the CSV built from the rows as they stand now
 * (so the user's corrections are what gets exported).
 */

// The backend's column names (DocumentProcessor), upper-cased with spaces.
const AMOUNT_COLUMNS = ['AMOUNT POSTED', 'AMOUNT', 'TRANSACTION AMOUNT'];

/** Index of each column the review view shows; -1 when the read did not produce it. */
export function keyColumns(columns) {
  const at = (name) => columns.indexOf(name);
  return {
    date: at('TRANSACTION DATE'),
    type: at('TRANSACTION TYPE'),
    description: at('DESCRIPTION'),
    beneficiary: at('BENEFICIARY'),
    amounts: AMOUNT_COLUMNS.map(at).filter((i) => i >= 0),
  };
}

/** The column holding a row's money: the first amount column with a value. */
export function amountIndex(row, key) {
  return key.amounts.find((i) => String(row[i] ?? '').trim() !== '') ?? key.amounts[0] ?? -1;
}

/** "-9.90 PLN", "-1 234,56" or "−12.50" → number; NaN when the cell is not an amount. */
export function parseAmount(value) {
  // Real reads carry the currency ("-9.90 PLN"); keep only the sign, digits and separators.
  const s = String(value ?? '').replace('−', '-').replace(/[^\d,.+-]/g, '');
  if (!s) return NaN;
  return Number(s.includes(',') && !s.includes('.') ? s.replace(',', '.') : s.replace(/,/g, ''));
}

/** Money in, money out, net and the date range of the rows as they stand. */
export function summarize(columns, rows) {
  const key = keyColumns(columns);
  let moneyIn = 0;
  let moneyOut = 0;
  const dates = [];
  rows.forEach((row) => {
    const n = parseAmount(row[amountIndex(row, key)]);
    if (n > 0) moneyIn += n;
    if (n < 0) moneyOut -= n;
    const d = key.date >= 0 ? String(row[key.date] ?? '').trim() : '';
    if (d) dates.push(d);
  });
  dates.sort(); // ISO dates from the backend sort as text
  return { count: rows.length, moneyIn, moneyOut, net: moneyIn - moneyOut, from: dates[0], to: dates[dates.length - 1] };
}

const csvCell = (v) => {
  const s = v == null ? '' : String(v);
  return /[",\r\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
};

/** CSV text of the table, with a BOM so Excel opens Polish characters correctly. */
export function toCsv(columns, rows) {
  return '\uFEFF' + [columns, ...rows].map((r) => r.map(csvCell).join(',')).join('\r\n') + '\r\n';
}

/** Save the current rows as a CSV file named after the statement. */
export function downloadCsv(columns, rows, filename) {
  const url = URL.createObjectURL(new Blob([toCsv(columns, rows)], { type: 'text/csv;charset=utf-8' }));
  const link = document.createElement('a');
  link.href = url;
  link.download = (filename || 'statement').replace(/\.[^.]+$/, '') + '.csv';
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}
