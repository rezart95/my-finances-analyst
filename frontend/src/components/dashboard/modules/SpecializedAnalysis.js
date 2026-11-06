import React from 'react';
import ChartSection from '../ChartSection';
import { HBars, YEAR_SERIES } from '../chartKit';

const pandemicSeries = YEAR_SERIES('spending2020', 'spending2021', '2020 pandemic', '2021 recovery');
const habitSeries = YEAR_SERIES('spending2020', 'spending2021', '2020 lockdown', '2021 recovery');

export const PandemicPurchases = ({ pandemicPurchasesData }) => (
  <ChartSection
    id="pandemic"
    title="Pandemic purchases: health and working from home"
    description="Medical costs, furniture for the home office and online shopping."
    series={pandemicSeries}
  >
    <HBars data={pandemicPurchasesData} series={pandemicSeries} />
  </ChartSection>
);

export const DailyHabits = ({ highFrequencyConsumptionData }) => (
  <ChartSection
    id="daily"
    title="Daily habits: eating, drinking, groceries"
    description="Total spent on the purchases made most often, lockdown year against recovery year."
    series={habitSeries}
  >
    <HBars data={highFrequencyConsumptionData} series={habitSeries} />
  </ChartSection>
);
