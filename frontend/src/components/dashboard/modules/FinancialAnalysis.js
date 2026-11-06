import React from 'react';
import ChartSection from '../ChartSection';
import { HBars, C } from '../chartKit';

const series = [
  { key: 'salary', name: 'Salary', color: C.y2020 },
  { key: 'rent', name: 'Rent', color: C.y2021 },
];

/**
 * Salary and rent as amounts, with rent burden (rent as % of salary) set as
 * figures beside the chart instead of on a second y-axis.
 */
const FinancialAnalysis = ({ salaryVsRentAnalysis: s }) => {
  const chartData = [
    { year: '2020', salary: s.salary2020, rent: s.rent2020, rentPercentage: s.rentPercentage2020 },
    { year: '2021', salary: s.salary2021, rent: s.rent2021, rentPercentage: s.rentPercentage2021 },
  ];

  return (
    <ChartSection
      id="rent"
      title="Salary against rent"
      description="Income received and rent paid each year, and the share of salary that went to rent."
      series={series}
      aside={
        <dl className="grid grid-cols-2 border-y border-paper-rule lg:grid-cols-1 lg:self-start">
          {chartData.map((d, i) => (
            <div
              key={d.year}
              className={`py-4 ${i === 0 ? 'pr-4 lg:border-b lg:border-paper-rule lg:pr-0' : 'border-l border-paper-rule pl-4 lg:border-l-0 lg:pl-0'}`}
            >
              <dt className="text-[11px] uppercase tracking-[0.14em] text-ink-600">Rent burden {d.year}</dt>
              <dd className="mt-1 font-figure text-2xl text-ink-900">{d.rentPercentage.toFixed(1)}%</dd>
              <dd className="mt-0.5 text-xs text-ink-500">of salary went to rent</dd>
            </div>
          ))}
        </dl>
      }
    >
      <HBars data={chartData} categoryKey="year" series={series} labelWidth={44} />
    </ChartSection>
  );
};

export default FinancialAnalysis;
