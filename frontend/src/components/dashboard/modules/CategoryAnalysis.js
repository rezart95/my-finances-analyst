import React from 'react';
import ChartSection from '../ChartSection';
import { HBars, YEAR_SERIES } from '../chartKit';

const series = YEAR_SERIES('avg2020', 'avg2021', '2020 average', '2021 average');

const CategoryAnalysis = ({ categoryPriceChanges }) => (
  <ChartSection
    id="avg-price"
    title="What a typical purchase cost"
    description="Average amount per transaction in each category, 2020 against 2021."
    series={series}
  >
    <HBars
      data={categoryPriceChanges.filter((item) => item.category !== 'Salary' && item.category !== 'Education').slice(0, 8)}
      series={series}
    />
  </ChartSection>
);

export default CategoryAnalysis;
