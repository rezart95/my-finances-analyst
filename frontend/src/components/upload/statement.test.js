import { keyColumns, amountIndex, parseAmount, summarize, toCsv } from './statement';

const COLS = ['TRANSACTION DATE', 'TRANSACTION TYPE', 'DESCRIPTION', 'AMOUNT POSTED', 'AMOUNT'];

test('amounts parse in the forms a statement prints them', () => {
  expect(parseAmount('-12.50')).toBe(-12.5);
  expect(parseAmount('-1 234,56')).toBeCloseTo(-1234.56);
  expect(parseAmount('1,234.56')).toBeCloseTo(1234.56);
  expect(parseAmount('-9.90 PLN')).toBe(-9.9); // as a real Bank Millennium read returns it
  expect(parseAmount('1 234,56 EUR')).toBeCloseTo(1234.56);
  expect(parseAmount('PLN')).toBeNaN();
  expect(parseAmount('')).toBeNaN();
});

test('a row takes its money from the first amount column that has a value', () => {
  const key = keyColumns(COLS);
  expect(amountIndex(['2021-03-01', 'X', 'Y', '', '-5.00'], key)).toBe(4);
  expect(amountIndex(['2021-03-01', 'X', 'Y', '-7.00', '-5.00'], key)).toBe(3);
});

test('the summary splits money in from money out and finds the date range', () => {
  const rows = [
    ['2021-03-09', 'CARD', 'LIDL', '-20.00', ''],
    ['2021-03-01', 'TRANSFER IN', 'SALARY', '', '1000.00'],
    ['2021-03-31', 'CARD', 'ZABKA', '-5.50', ''],
  ];
  expect(summarize(COLS, rows)).toEqual({ count: 3, moneyIn: 1000, moneyOut: 25.5, net: 974.5, from: '2021-03-01', to: '2021-03-31' });
});

test('the CSV keeps commas, quotes and line breaks inside their cells', () => {
  const csv = toCsv(['A', 'B'], [['x, y', 'say "hi"'], ['line\nbreak', '']]);
  expect(csv).toBe('\uFEFFA,B\r\n"x, y","say ""hi"""\r\n"line\nbreak",\r\n');
});
