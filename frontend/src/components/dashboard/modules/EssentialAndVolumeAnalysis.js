import React from 'react';
import ChartSection from '../ChartSection';
import { HBars, YEAR_SERIES, C } from '../chartKit';

const pct = (v) => `${Number(v) > 0 ? '+' : ''}${Number(v).toFixed(1)}`;

export const EssentialImpact = ({ essentialCategoriesData }) => (
  <ChartSection
    id="essentials"
    title="Price change on everyday essentials"
    description="Change in the average transaction from 2020 to 2021."
    series={[
      essentialCategoriesData.some((d) => d.change2020to2021 > 0) && { key: 'up', name: 'Got pricier', color: C.up },
      essentialCategoriesData.some((d) => d.change2020to2021 <= 0) && { key: 'down', name: 'Got cheaper', color: C.down },
    ].filter(Boolean)}
  >
    <HBars
      data={essentialCategoriesData}
      series={[{ key: 'change2020to2021', name: 'Change 2020 to 2021', color: C.up }]}
      colorFor={(row) => (row.change2020to2021 > 0 ? C.up : C.down)}
      format={pct}
      unit="%"
      zeroLine
      valueLabels
    />
  </ChartSection>
);

const volumeSeries = YEAR_SERIES('count2020', 'count2021', '2020 transactions', '2021 transactions');

export const VolumeChange = ({ volumeChangeData }) => (
  <ChartSection
    id="frequency"
    title="How often I bought"
    description="Number of transactions per category, ordered by the size of the change."
    series={volumeSeries}
  >
    <HBars data={volumeChangeData.slice(0, 8)} series={volumeSeries} format={(v) => `${v}`} />
  </ChartSection>
);
