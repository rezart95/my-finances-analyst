import React from 'react';
import { money } from '../chartKit';

/**
 * Ruled ledger tables. Figures are right-aligned in the machine face; the
 * first column stays pinned while the rest scrolls sideways on a phone.
 */
function Ledger({ id, title, description, columns, rows }) {
  return (
    <section className="border-t border-paper-rule pb-10 pt-6" aria-labelledby={`${id}-h`}>
      <h2 id={`${id}-h`} className="text-lg font-semibold tracking-[-0.01em] text-ink-900">
        {title}
      </h2>
      {description && <p className="mt-1 max-w-[62ch] text-sm text-ink-600">{description}</p>}
      <div className="mt-4 overflow-x-auto border border-paper-rule bg-paper-light" tabIndex={0} role="region" aria-labelledby={`${id}-h`}>
        <table className="w-full min-w-max border-collapse text-left">
          <thead>
            <tr className="border-b border-paper-rule bg-ink-100/50">
              {columns.map((c, i) => (
                <th
                  key={c.label}
                  scope="col"
                  className={`whitespace-nowrap px-4 py-2.5 text-[11px] font-normal uppercase tracking-[0.14em] text-ink-600 ${
                    c.num ? 'text-right' : ''
                  } ${i === 0 ? 'sticky left-0 z-10 bg-ink-100' : ''}`}
                >
                  {c.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row, r) => (
              <tr key={r} className="group border-b border-paper-rule last:border-b-0">
                {columns.map((c, i) => (
                  <td
                    key={c.label}
                    className={`whitespace-nowrap px-4 py-2.5 ${
                      c.num ? 'text-right font-figure text-xs text-ink-900' : 'text-sm text-ink-800'
                    } ${i === 0 ? 'sticky left-0 z-10 bg-paper-light font-medium group-hover:bg-ink-100' : 'group-hover:bg-ink-100/60'}`}
                  >
                    {c.render(row)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}

const Change = ({ value }) => (
  <span className={value >= 0 ? 'text-ink-900' : 'text-ink-500'}>
    {value >= 0 ? '+' : ''}
    {value.toFixed(1)}%
  </span>
);

export const CategoryTable = ({ categoryPriceChanges }) => (
  <Ledger
    id="category-table"
    title="Category ledger"
    description="Averages, totals and transaction counts per category. Amounts in PLN."
    rows={categoryPriceChanges.slice(0, 12)}
    columns={[
      { label: 'Category', render: (d) => d.category },
      { label: '2020 avg', num: true, render: (d) => money(d.avg2020) },
      { label: '2021 avg', num: true, render: (d) => money(d.avg2021) },
      { label: 'Change', num: true, render: (d) => <Change value={d.change2020to2021} /> },
      { label: '2020 total', num: true, render: (d) => money(d.total2020) },
      { label: '2021 total', num: true, render: (d) => money(d.total2021) },
      { label: '2020 txns', num: true, render: (d) => d.transactions2020 },
      { label: '2021 txns', num: true, render: (d) => d.transactions2021 },
    ]}
  />
);

export const MerchantTables = ({ topFrequencyMerchants, shopAnalysis }) => (
  <>
    <Ledger
      id="merchant-table"
      title="Top merchants by visits"
      rows={topFrequencyMerchants}
      columns={[
        { label: 'Merchant', render: (d) => d.merchant },
        { label: 'Category', render: (d) => d.category },
        { label: 'Transactions', num: true, render: (d) => d.frequency },
      ]}
    />
    <Ledger
      id="shop-table"
      title="Grocery chains ledger"
      description="Amounts in PLN."
      rows={shopAnalysis.slice(0, 10)}
      columns={[
        { label: 'Shop', render: (d) => d.shop },
        { label: 'Category', render: (d) => d.category },
        { label: '2020 total', num: true, render: (d) => money(d.spending2020) },
        { label: '2021 total', num: true, render: (d) => money(d.spending2021) },
        { label: '2020 avg', num: true, render: (d) => money(d.avg2020) },
        { label: '2021 avg', num: true, render: (d) => money(d.avg2021) },
      ]}
    />
  </>
);
