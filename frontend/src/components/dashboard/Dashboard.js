/**
 * @fileoverview Main dashboard component that orchestrates all analytics sections
 * @author My Finances Auditor Team
 * @version 1.0.0
 */

import React from 'react';
import { useTransactionData } from '../../hooks/useTransactionData';
import LoadingSpinner from '../ui/LoadingSpinner';
import ErrorMessage from '../ui/ErrorMessage';
import StatsCard from '../ui/StatsCard';
import OverallSpendingTrends from './OverallSpendingTrends';
import CategoryAnalysis from './CategoryAnalysis';
import MonthlyTrends from './MonthlyTrends';
import MerchantAnalysis from './MerchantAnalysis';
import PandemicAnalysis from './PandemicAnalysis';
import SalaryVsRentAnalysis from './SalaryVsRentAnalysis';
import DetailedCategoryTable from './DetailedCategoryTable';
import KeyInsights from './KeyInsights';

/**
 * Dashboard Component - Main analytics dashboard
 * @returns {JSX.Element} Dashboard component
 */
export default function Dashboard() {
  const { data, analytics, loading, error, refreshData } = useTransactionData();

  if (loading) {
    return (
      <LoadingSpinner 
        size="large" 
        message="Loading financial data..." 
        fullScreen={false}
      />
    );
  }

  if (error) {
    return (
      <ErrorMessage 
        message={error} 
        onRetry={refreshData}
        fullWidth={true}
      />
    );
  }

  if (!analytics) {
    return (
      <ErrorMessage 
        message="No analytics data available. Please ensure you have transaction data."
        type="info"
        fullWidth={true}
      />
    );
  }

  return (
    <div className="space-y-8">
      {/* Dashboard Header */}
      <div className="text-center">
        <h1 className="text-3xl font-bold text-gray-800 mb-2">
          My 2020 vs 2021 Spending Analysis
        </h1>
        <p className="text-lg text-gray-600 mb-2">
          Comprehensive comparison of essential spending patterns during my life in Warsaw, Poland
        </p>
        <div className="mt-4 flex justify-center space-x-4 text-sm text-gray-500">
          <span>📊 Total Transactions: {(analytics.rawData2020.length + analytics.rawData2021.length).toLocaleString()}</span>
          <span>🏷️ Essential Categories: {analytics.filteredData.length.toLocaleString()}</span>
          <span>📅 Analysis Period: 2020-2021 Pandemic Recovery</span>
        </div>
      </div>

      {/* Key 2020-2021 Comparison KPIs */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatsCard
          title="2020 Total Spending"
          value={analytics.totalSpent2020}
          valueType="currency"
          icon="📊"
          color="blue"
          subtitle="Pandemic year"
        />
        <StatsCard
          title="2021 Total Spending"
          value={analytics.totalSpent2021}
          valueType="currency"
          icon="📈"
          color="purple"
          subtitle="Recovery year"
        />
        <StatsCard
          title="Rent as % of Salary (2021)"
          value={analytics.salaryVsRentAnalysis.rentPercentage2021}
          valueType="percentage"
          icon="🏠"
          color="yellow"
          subtitle="Financial health indicator"
        />
        <StatsCard
          title="Transactions (2020-2021)"
          value={analytics.rawData2020.length + analytics.rawData2021.length}
          valueType="number"
          icon="✅"
          color="green"
          subtitle="Total processed"
        />
      </div>

      {/* Monthly Spending Trends */}
      <MonthlyTrends 
        monthlyTrendData={analytics.monthlyTrendData}
        totalSpent2020={analytics.totalSpent2020}
        totalSpent2021={analytics.totalSpent2021}
      />

      {/* Category Analysis */}
      <CategoryAnalysis 
        categoryPriceChanges={analytics.categoryPriceChanges}
        essentialCategoriesData={analytics.essentialCategoriesData}
        volumeChangeData={analytics.volumeChangeData}
      />

      {/* Merchant Analysis */}
      <MerchantAnalysis 
        topFrequencyMerchants={analytics.topFrequencyMerchants}
        shopAnalysis={analytics.shopAnalysis}
      />

      {/* Pandemic Impact Analysis */}
      <PandemicAnalysis 
        pandemicPurchasesData={analytics.pandemicPurchasesData}
        highFrequencyConsumptionData={analytics.highFrequencyConsumptionData}
      />

      {/* Salary vs Rent Analysis */}
      <SalaryVsRentAnalysis 
        salaryVsRentAnalysis={analytics.salaryVsRentAnalysis}
      />

      {/* Key Insights Summary */}
      <KeyInsights 
        spendingChange2021={analytics.spendingChange2021}
        topFrequencyMerchants={analytics.topFrequencyMerchants}
        shopAnalysis={analytics.shopAnalysis}
        pandemicPurchasesData={analytics.pandemicPurchasesData}
        highFrequencyConsumptionData={analytics.highFrequencyConsumptionData}
        totalSpent2020={analytics.totalSpent2020}
        totalSpent2021={analytics.totalSpent2021}
      />

      {/* Detailed Category Analysis Table */}
      <DetailedCategoryTable 
        categoryPriceChanges={analytics.categoryPriceChanges}
      />

      {/* Data Summary Footer */}
      <div className="bg-white rounded-lg shadow-sm p-6 border border-gray-200">
        <h3 className="text-lg font-semibold text-gray-800 mb-4">📋 Data Processing Summary</h3>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 text-sm">
          <div className="flex justify-between">
            <span className="font-medium text-gray-700">2020 Raw Transactions:</span>
            <span className="text-gray-600">{analytics.rawData2020.length.toLocaleString()}</span>
          </div>
          <div className="flex justify-between">
            <span className="font-medium text-gray-700">2021 Raw Transactions:</span>
            <span className="text-gray-600">{analytics.rawData2021.length.toLocaleString()}</span>
          </div>
          <div className="flex justify-between">
            <span className="font-medium text-gray-700">Essential Categories:</span>
            <span className="text-gray-600">{analytics.data2020.length + analytics.data2021.length} filtered</span>
          </div>
          <div className="flex justify-between">
            <span className="font-medium text-gray-700">Analysis Coverage:</span>
            <span className="text-gray-600">{Object.keys(analytics.categoryAnalysis).length} categories</span>
          </div>
        </div>
        <div className="mt-4 text-center text-xs text-gray-500">
          Analyzing {((analytics.filteredData.length / (analytics.rawData2020.length + analytics.rawData2021.length)) * 100).toFixed(1)}% of total transactions for essential spending patterns during pandemic recovery
        </div>
      </div>
    </div>
  );
}
