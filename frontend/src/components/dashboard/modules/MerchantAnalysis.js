import React from 'react';
import ChartSection from '../ChartSection';
import { HBars, YEAR_SERIES, C } from '../chartKit';
import { getTopFrequencyMerchants } from '../utils/dataProcessing';

const shopSeries = YEAR_SERIES('spending2020', 'spending2021', '2020 spent', '2021 spent');

const MerchantAnalysis = ({ shopAnalysis }) => {
  const topFrequencyMerchants = getTopFrequencyMerchants();
  return (
    <>
      <ChartSection
        id="top-merchants"
        title="Where I paid most often"
        description="The five merchants with the most transactions."
      >
        <HBars
          data={topFrequencyMerchants}
          categoryKey="merchant"
          series={[{ key: 'frequency', name: 'Transactions', color: C.single }]}
          format={(v) => `${v}`}
          labelWidth={96}
        />
      </ChartSection>
      <ChartSection
        id="grocers"
        title="Grocery chains compared"
        description="Total spent at each supermarket chain, 2020 against 2021."
        series={shopSeries}
      >
        <HBars data={shopAnalysis.slice(0, 10)} categoryKey="shop" series={shopSeries} labelWidth={96} />
      </ChartSection>
    </>
  );
};

export default MerchantAnalysis;
