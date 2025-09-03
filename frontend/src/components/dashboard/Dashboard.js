/**
 * @fileoverview Main dashboard component that orchestrates all analytics sections
 * @author My Finances Auditor Team
 * @version 1.0.0
 */

import React, { useContext, useState, useEffect } from 'react';
import { AuthContext } from '../../AuthContext';
import axios from 'axios';

// Import dashboard modules
import MonthlyTrends from './modules/MonthlyTrends';
import CategoryAnalysis from './modules/CategoryAnalysis';
import MerchantAnalysis from './modules/MerchantAnalysis';
import EssentialAndVolumeAnalysis from './modules/EssentialAndVolumeAnalysis';
import SpecializedAnalysis from './modules/SpecializedAnalysis';
import FinancialAnalysis from './modules/FinancialAnalysis';
import AnalysisInsights from './modules/AnalysisInsights';
import DataTables from './modules/DataTables';

// Import utilities
import { processDashboardData, formatCurrency } from './utils/dataProcessing';

const COLORS = ['#6366F1', '#8B5CF6', '#06B6D4', '#F59E0B', '#EC4899'];

/**
 * Dashboard Component - Main analytics dashboard
 * @returns {JSX.Element} Dashboard component
 */
export default function Dashboard() {
  const { token } = useContext(AuthContext);
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [analytics, setAnalytics] = useState(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        // Use dynamic API URL - localhost for development, relative for production (mobile)
        const apiUrl = window.location.hostname === 'localhost' 
          ? 'http://localhost:8000/api/transactions/curated'
          : '/api/transactions/curated';
        
        const response = await axios.get(apiUrl, {
          headers: { Authorization: `Bearer ${token}` }
        });

        setData(response.data);
        // Process data using our utility function
        const processedAnalytics = processDashboardData(response.data);
        setAnalytics(processedAnalytics);
      } catch (e) {
        let errorMessage = 'Failed to fetch dashboard data';
        if (e.response?.status === 401) {
          errorMessage = 'Authentication failed. Please log in again.';
        } else if (e.response?.status === 404) {
          errorMessage = 'Dashboard API endpoint not found.';
        } else if (e.response?.status >= 500) {
          errorMessage = 'Server error. Please try again later.';
        } else if (e.message) {
          errorMessage = `Network error: ${e.message}`;
        }

        setError(errorMessage);
      } finally {
        setLoading(false);
      }
    };

    if (token) {
      fetchData();
    } else {
      setLoading(false);
    }
  }, [token]);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#6366F1] mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading 2020-2021 spending analysis...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-[#eaf1fb] to-[#f6fafd] p-6">
        <div className="max-w-4xl mx-auto">
          <div className="bg-red-50 border border-red-200 rounded-lg p-6">
            <h2 className="text-xl font-semibold text-red-800 mb-4">Dashboard Error</h2>
            <p className="text-red-700 mb-4">{error}</p>
            <div className="space-y-2 text-sm text-red-600">
              <p><strong>API URL:</strong> {window.location.hostname === 'localhost' ? 'http://localhost:8000' : window.location.origin}/api/transactions/curated</p>
            </div>
            {/* Test Buttons */}
            <div className="flex space-x-3 mt-4">
              <button
                onClick={async () => {
                  try {
                    const healthUrl = window.location.hostname === 'localhost' 
                      ? 'http://localhost:8000/api/health/'
                      : '/api/health/';
                    const healthResponse = await axios.get(healthUrl);
                    alert('✅ Backend is reachable! Health check passed.');
                  } catch (e) {
                    alert('❌ Backend not reachable. Check if server is running.');
                  }
                }}
                className="px-4 py-2 bg-[#6366F1] text-white rounded hover:bg-[#4F46E5] transition-colors"
              >
                Test Backend Connection
              </button>
              <button
                onClick={async () => {
                  try {
                    const curatedUrl = window.location.hostname === 'localhost' 
                      ? 'http://localhost:8000/api/transactions/curated'
                      : '/api/transactions/curated';
                    const curatedResponse = await axios.get(curatedUrl, {
                      headers: { Authorization: `Bearer ${token}` }
                    });
                    alert(`✅ Curated endpoint works! Found ${curatedResponse.data.length} transactions.`);
                    // Reload the dashboard
                    window.location.reload();
                  } catch (e) {
                    if (e.response?.status === 401) {
                      alert('❌ Authentication failed. Please log out and log back in.');
                    } else if (e.response?.status === 500) {
                      alert('❌ Server error. Check backend logs for database issues.');
                    } else {
                      alert(`❌ Curated endpoint error: ${e.response?.data?.detail || e.message}`);
                    }
                  }
                }}
                className="px-4 py-2 bg-[#8B5CF6] text-white rounded hover:bg-[#7C3AED] transition-colors"
              >
                Test Curated Endpoint
              </button>
              <button
                onClick={() => window.location.reload()}
                className="px-4 py-2 bg-[#06B6D4] text-white rounded hover:bg-[#0891B2] transition-colors"
              >
                Retry Dashboard
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!analytics) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-[#eaf1fb] to-[#f6fafd] p-6">
        <div className="max-w-4xl mx-auto">
          <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-6">
            <h2 className="text-xl font-semibold text-yellow-800 mb-4">No Data Available</h2>
            <p className="text-yellow-700">No analytics data available. Please ensure you have transaction data.</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#eaf1fb] to-[#f6fafd] p-6">
      <div className="max-w-7xl mx-auto space-y-6">

        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-800 mb-2">
            My 2020 vs 2021 Spending Analysis
          </h1>
          <p className="text-lg text-gray-600 mb-2">
            Comprehensive comparison of essential spending patterns during my life in Warsaw, Poland
          </p>
        </div>

        {/* Key 2020-2021 Comparison KPIs */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="bg-white rounded-xl shadow-lg p-6 border-l-4 border-[#6366F1]">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">2020 Total Spending</p>
                <p className="text-2xl font-bold text-[#6366F1]">{formatCurrency(analytics.totalSpent2020)}</p>
              </div>
              <div className="p-3 bg-[#6366F1] bg-opacity-10 rounded-full">
                <svg className="w-6 h-6 text-[#6366F1]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                </svg>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-lg p-6 border-l-4 border-[#8B5CF6]">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">2021 Total Spending</p>
                <p className="text-2xl font-bold text-[#8B5CF6]">{formatCurrency(analytics.totalSpent2021)}</p>
              </div>
              <div className="p-3 bg-[#8B5CF6] bg-opacity-10 rounded-full">
                <svg className="w-6 h-6 text-[#8B5CF6]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
                </svg>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-lg p-6 border-l-4 border-[#06B6D4]">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Rent as % of Salary (2021)</p>
                <p className="text-2xl font-bold text-[#06B6D4]">{analytics.salaryVsRentAnalysis.rentPercentage2021.toFixed(1)}%</p>
              </div>
              <div className="p-3 bg-[#06B6D4] bg-opacity-10 rounded-full">
                <svg className="w-6 h-6 text-[#06B6D4]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1" />
                </svg>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-lg p-6 border-l-4 border-[#F59E0B]">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Transactions (2020-2021)</p>
                <p className="text-2xl font-bold text-[#F59E0B]">{analytics.rawData2020.length + analytics.rawData2021.length}</p>
              </div>
              <div className="p-3 bg-[#F59E0B] bg-opacity-10 rounded-full">
                <svg className="w-6 h-6 text-[#F59E0B]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
            </div>
          </div>
        </div>

        {/* Dashboard Modules */}
        <MonthlyTrends monthlyTrendData={analytics.monthlyTrendData} />
        <CategoryAnalysis categoryPriceChanges={analytics.categoryPriceChanges} />
        <MerchantAnalysis
          topFrequencyMerchants={analytics.topFrequencyMerchants}
          shopAnalysis={analytics.shopAnalysis}
        />
        <EssentialAndVolumeAnalysis
          essentialCategoriesData={analytics.essentialCategoriesData}
          volumeChangeData={analytics.volumeChangeData}
        />
        <SpecializedAnalysis
          pandemicPurchasesData={analytics.pandemicPurchasesData}
          highFrequencyConsumptionData={analytics.highFrequencyConsumptionData}
        />
        <FinancialAnalysis salaryVsRentAnalysis={analytics.salaryVsRentAnalysis} />
        <AnalysisInsights
          spendingChange2021={analytics.spendingChange2021}
          topFrequencyMerchants={analytics.topFrequencyMerchants}
          shopAnalysis={analytics.shopAnalysis}
          pandemicPurchasesData={analytics.pandemicPurchasesData}
          highFrequencyConsumptionData={analytics.highFrequencyConsumptionData}
        />
        <DataTables
          categoryPriceChanges={analytics.categoryPriceChanges}
          topFrequencyMerchants={analytics.topFrequencyMerchants}
          shopAnalysis={analytics.shopAnalysis}
        />

      </div>
    </div>
  );
}
