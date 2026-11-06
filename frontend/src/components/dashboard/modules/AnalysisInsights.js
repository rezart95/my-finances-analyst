import React from 'react';
import { money } from '../chartKit';

const sum = (arr, key) => arr.reduce((t, item) => t + item[key], 0);
const F = ({ children }) => <span className="font-figure text-[13px] text-ink-900">{children}</span>;

/** Five findings as a ruled list: label column, statement column. */
const AnalysisInsights = ({
  spendingChange2021,
  topFrequencyMerchants,
  shopAnalysis,
  pandemicPurchasesData,
  highFrequencyConsumptionData,
}) => {
  const grocers = shopAnalysis.filter((s) => s.category === 'Groceries');

  const rows = [
    {
      label: 'Money in and out',
      text: (
        <>
          Salary received plus spending {spendingChange2021 >= 0 ? 'rose' : 'fell'} by{' '}
          <F>{Math.abs(spendingChange2021).toFixed(1)}%</F> from 2020 to 2021.
        </>
      ),
    },
    {
      label: 'Most frequent',
      text:
        topFrequencyMerchants.length > 1 ? (
          <>
            {topFrequencyMerchants[0].merchant} leads with <F>{topFrequencyMerchants[0].frequency}</F> transactions, followed by{' '}
            {topFrequencyMerchants[1].merchant} with <F>{topFrequencyMerchants[1].frequency}</F>.
          </>
        ) : (
          'Transaction frequency shows where everyday money goes.'
        ),
    },
    {
      label: 'Groceries',
      text: grocers.length ? (
        <>
          {grocers[0].shop} leads grocery spending with <F>{money(grocers[0].spending2021 || 0)}</F> PLN in 2021.
        </>
      ) : (
        'Grocery spending stayed with a few established chains.'
      ),
    },
    {
      label: 'Pandemic buys',
      text: (
        <>
          Medical costs, furniture and online shopping for working from home came to{' '}
          <F>{money(sum(pandemicPurchasesData, 'spending2020'))}</F> PLN in 2020, against{' '}
          <F>{money(sum(pandemicPurchasesData, 'spending2021'))}</F> PLN in 2021.
        </>
      ),
    },
    {
      label: 'Daily habits',
      text: (
        <>
          Fast food, restaurants, drinks and groceries show the lockdown effect:{' '}
          <F>{money(sum(highFrequencyConsumptionData, 'spending2020'))}</F> PLN in 2020 against{' '}
          <F>{money(sum(highFrequencyConsumptionData, 'spending2021'))}</F> PLN in 2021.
        </>
      ),
    },
  ];

  return (
    <section className="border-t border-paper-rule pb-10 pt-6" aria-labelledby="findings-h">
      <h2 id="findings-h" className="text-lg font-semibold tracking-[-0.01em] text-ink-900">
        What changed between 2020 and 2021
      </h2>
      <dl className="mt-4 divide-y divide-paper-rule border-y border-paper-rule">
        {rows.map((r) => (
          <div key={r.label} className="grid gap-1 py-4 sm:grid-cols-[10rem_minmax(0,1fr)] sm:gap-6">
            <dt className="text-[13px] font-semibold uppercase tracking-[0.14em] text-ink-600">{r.label}</dt>
            <dd className="max-w-[62ch] text-[15px] leading-relaxed text-ink-800">{r.text}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
};

export default AnalysisInsights;
