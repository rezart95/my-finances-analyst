import React from 'react';
import { formatCurrency } from '../utils/dataProcessing';

const AnalysisInsights = ({
  spendingChange2021,
  topFrequencyMerchants,
  shopAnalysis,
  pandemicPurchasesData,
  highFrequencyConsumptionData
}) => {
  return (
    <div className="bg-white rounded-xl shadow-lg p-6">
      <h3 className="text-lg font-semibold text-gray-800 mb-4">
        💡 2020 vs 2021 Spending Insights
      </h3>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        <div className="bg-[#0078D4] bg-opacity-10 p-4 rounded-lg">
          <h4 className="font-semibold text-[#0078D4] mb-2">Overall Spending Trend</h4>
          <p className="text-sm text-[#0078D4]">
            Total spending {spendingChange2021 >= 0 ? 'increased' : 'decreased'} by{' '}
            <span className="font-bold">{Math.abs(spendingChange2021).toFixed(1)}%</span> from 2020 to 2021,
            reflecting post-pandemic economic recovery.
          </p>
        </div>

        <div className="bg-[#8B5CF6] bg-opacity-10 p-4 rounded-lg">
          <h4 className="font-semibold text-[#8B5CF6] mb-2">Top Transaction Frequencies</h4>
          <p className="text-sm text-[#8B5CF6]">
            {topFrequencyMerchants.length > 0 ? `BOLT leads with ${topFrequencyMerchants[0]?.frequency} transactions, followed by BIEDRONKA with ${topFrequencyMerchants[1]?.frequency} transactions, showing your most frequently used services.` : 'Transaction frequency analysis shows your spending patterns.'}
          </p>
        </div>

        <div className="bg-[#06B6D4] bg-opacity-10 p-4 rounded-lg">
          <h4 className="font-semibold text-[#06B6D4] mb-2">Grocery Market Leaders</h4>
          <p className="text-sm text-[#06B6D4]">
            {shopAnalysis.filter(s => s.category === 'Groceries').length > 0 ? `Biedronka leads grocery spending with ${formatCurrency(shopAnalysis.filter(s => s.category === 'Groceries')[0]?.spending2021 || 0)} in 2021.` : 'Grocery spending shows stable patterns with established market leaders.'}
          </p>
        </div>

        <div className="bg-[#F59E0B] bg-opacity-10 p-4 rounded-lg">
          <h4 className="font-semibold text-[#F59E0B] mb-2">Pandemic Purchases</h4>
          <p className="text-sm text-[#F59E0B]">
            Medical expenses, furniture, and online shopping surged in 2020 for WFH setup, with ${formatCurrency(pandemicPurchasesData.reduce((sum, item) => sum + item.spending2020, 0))} spent vs ${formatCurrency(pandemicPurchasesData.reduce((sum, item) => sum + item.spending2021, 0))} in 2021.
          </p>
        </div>

        <div className="bg-[#EC4899] bg-opacity-10 p-4 rounded-lg">
          <h4 className="font-semibold text-[#EC4899] mb-2">High-Frequency Consumption</h4>
          <p className="text-sm text-[#EC4899]">
            Fast food, restaurants, drinks, and groceries show lockdown impact with ${formatCurrency(highFrequencyConsumptionData.reduce((sum, item) => sum + item.spending2020, 0))} in 2020 vs ${formatCurrency(highFrequencyConsumptionData.reduce((sum, item) => sum + item.spending2021, 0))} in 2021.
          </p>
        </div>
      </div>
    </div>
  );
};

export default AnalysisInsights;
