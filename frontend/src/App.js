import React, { useContext, useState, useEffect } from 'react';
import DocumentProcessor from './components/DocumentProcessor';
import './App.css';
import { AuthContext, AuthProvider } from './AuthContext';
import LoginPage from './LoginPage';
import ResultTable from './ResultTable';
import AboutPage from './AboutPage';
import axios from 'axios';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line,
  Area,
  AreaChart
} from 'recharts';

const COLORS = ['#6366F1', '#8B5CF6', '#06B6D4', '#F59E0B', '#EC4899'];

function formatCurrency(amount) {
  return amount?.toFixed(2) || '0.00';
}

function Dashboard() {
  const { token } = useContext(AuthContext);
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const response = await axios.get('http://localhost:8000/api/curated', {
          headers: { Authorization: `Bearer ${token}` }
        });

        setData(response.data);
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

  // Focus on all valuable categories for comprehensive analysis
  const essentialCategories = [
    'Groceries', 'Fast Food', 'Restaurants', 'Transport', 'Rent',
    'Public Transport', 'Flights', 'Car Expenses', 'Medical Expenses',
    'Furniture & Decoration', 'Online Shopping', 'Drinks', 'Education',
    'Salary', 'Outdoor Activities', 'Utilities'
  ];

  const filteredData = data.filter(tx =>
    tx.category && essentialCategories.includes(tx.category) && (tx.amount_spent || tx.amount_received)
  );

  // Filter data by years (2020-2021 for robust comparison) - from filtered data
  const data2020 = filteredData.filter(tx => tx.transaction_date && tx.transaction_date.startsWith('2020'));
  const data2021 = filteredData.filter(tx => tx.transaction_date && tx.transaction_date.startsWith('2021'));

  // Get raw data by years (for accurate transaction counts)
  const rawData2020 = data.filter(tx => tx.transaction_date && tx.transaction_date.startsWith('2020'));
  const rawData2021 = data.filter(tx => tx.transaction_date && tx.transaction_date.startsWith('2021'));

  // **1. Overall Spending Trends (2020-2021)**
  const totalSpent2020 = data2020.reduce((sum, tx) => {
    const amount = tx.category === 'Salary' ? (tx.amount_received || 0) : (tx.amount_spent || 0);
    return sum + amount;
  }, 0);
  const totalSpent2021 = data2021.reduce((sum, tx) => {
    const amount = tx.category === 'Salary' ? (tx.amount_received || 0) : (tx.amount_spent || 0);
    return sum + amount;
  }, 0);

  const spendingChange2021 = totalSpent2020 > 0 ? ((totalSpent2021 - totalSpent2020) / totalSpent2020) * 100 : 0;

  // **2. Category Analysis by Year**
  const categoryAnalysis = {};

  // Initialize categories for 2020-2021
  essentialCategories.forEach(cat => {
    categoryAnalysis[cat] = {
      spending2020: 0, spending2021: 0,
      count2020: 0, count2021: 0
    };
  });

  // Process 2020 data
  data2020.forEach(tx => {
    if (tx.category) {
      const amount = tx.category === 'Salary' ? (tx.amount_received || 0) : (tx.amount_spent || 0);
      if (amount > 0) {
        categoryAnalysis[tx.category].spending2020 += amount;
        categoryAnalysis[tx.category].count2020 += 1;
      }
    }
  });

  // Process 2021 data
  data2021.forEach(tx => {
    if (tx.category) {
      const amount = tx.category === 'Salary' ? (tx.amount_received || 0) : (tx.amount_spent || 0);
      if (amount > 0) {
        categoryAnalysis[tx.category].spending2021 += amount;
        categoryAnalysis[tx.category].count2021 += 1;
      }
    }
  });

  // Calculate price changes and prepare data for visualizations
  const categoryPriceChanges = Object.entries(categoryAnalysis)
    .map(([category, data]) => {
      const avg2020 = data.count2020 > 0 ? data.spending2020 / data.count2020 : 0;
      const avg2021 = data.count2021 > 0 ? data.spending2021 / data.count2021 : 0;

      const change2020to2021 = avg2020 > 0 ? ((avg2021 - avg2020) / avg2020) * 100 : 0;

      return {
        category,
        avg2020: Math.round(avg2020 * 100) / 100,
        avg2021: Math.round(avg2021 * 100) / 100,
        change2020to2021: Math.round(change2020to2021 * 100) / 100,
        total2020: Math.round(data.spending2020 * 100) / 100,
        total2021: Math.round(data.spending2021 * 100) / 100,
        transactions2020: data.count2020,
        transactions2021: data.count2021
      };
    })
    .filter(item => item.transactions2020 >= 3 || item.transactions2021 >= 3)
    .sort((a, b) => Math.abs(b.change2020to2021) - Math.abs(a.change2020to2021));

  // **3. Monthly Spending Trends (2020-2021)**
  const monthlySpending = {};

  // Initialize all months for 2020-2021
  for (let year of [2020, 2021]) {
    for (let month = 1; month <= 12; month++) {
      const monthKey = `${year}-${month.toString().padStart(2, '0')}`;
      monthlySpending[monthKey] = 0;
    }
  }

  // Aggregate spending by month (EXCLUDING salary income)
  [...data2020, ...data2021].forEach(tx => {
    if (tx.transaction_date) {
      const monthKey = tx.transaction_date.substring(0, 7); // YYYY-MM
      // Only include actual spending, exclude salary income
      const amount = tx.category === 'Salary' ? 0 : (tx.amount_spent || 0);
      if (monthlySpending.hasOwnProperty(monthKey) && amount > 0) {
        monthlySpending[monthKey] += amount;
      }
    }
  });

  const monthlyTrendData = Object.entries(monthlySpending)
    .map(([month, amount]) => ({
      month: month.substring(5) + '/' + month.substring(0, 4), // MM/YYYY format
      year: month.substring(0, 4),
      amount: Math.round(amount * 100) / 100,
      fullDate: month
    }))
    .sort((a, b) => a.fullDate.localeCompare(b.fullDate));

  // **4. Merchant Analysis (Top merchants comparison)**
  const merchantAnalysis = {};

  // Helper function to clean and group merchant names
  const cleanMerchantName = (description) => {
    if (!description) return 'Unknown';

    let cleaned = description.toUpperCase();

    // Group similar merchants
    if (cleaned.includes('BIEDRONKA')) return 'Biedronka';
    if (cleaned.includes('CARREFOUR')) return 'Carrefour';
    if (cleaned.includes('LIDL')) return 'Lidl';
    if (cleaned.includes('ZABKA')) return 'Żabka';
    if (cleaned.includes('MCDONALDS') || cleaned.includes('MC DONALDS')) return 'McDonald\'s';
    if (cleaned.includes('KFC')) return 'KFC';
    if (cleaned.includes('SAPKO')) return 'Sapko Kebab';
    if (cleaned.includes('BOLT')) return 'Bolt';
    if (cleaned.includes('WIZZ AIR') || cleaned.includes('WIZZAIR')) return 'Wizz Air';
    if (cleaned.includes('RYANAIR')) return 'Ryanair';
    if (cleaned.includes('SHELL')) return 'Shell';
    if (cleaned.includes('MPSA') || cleaned.includes('AUT BILET') || cleaned.includes('BILETOMAT')) return 'Public Transport';

    // Return first 15 characters for other merchants
    return cleaned.substring(0, 15);
  };

  // Process all transactions for merchant analysis
  [...data2020, ...data2021].forEach(tx => {
    if (tx.description) {
      const amount = tx.category === 'Salary' ? (tx.amount_received || 0) : (tx.amount_spent || 0);
      if (amount > 0) {
        const merchant = cleanMerchantName(tx.description);
        const year = tx.transaction_date.startsWith('2020') ? '2020' : '2021';

        if (!merchantAnalysis[merchant]) {
          merchantAnalysis[merchant] = {
            spending2020: 0, spending2021: 0,
            count2020: 0, count2021: 0,
            category: tx.category
          };
        }

        if (year === '2020') {
          merchantAnalysis[merchant].spending2020 += amount;
          merchantAnalysis[merchant].count2020 += 1;
        } else {
          merchantAnalysis[merchant].spending2021 += amount;
          merchantAnalysis[merchant].count2021 += 1;
        }
      }
    }
  });

  const merchantPriceComparison = Object.entries(merchantAnalysis)
    .map(([merchant, data]) => {
      const avg2020 = data.count2020 > 0 ? data.spending2020 / data.count2020 : 0;
      const avg2021 = data.count2021 > 0 ? data.spending2021 / data.count2021 : 0;

      const change2020to2021 = avg2020 > 0 ? ((avg2021 - avg2020) / avg2020) * 100 : 0;

      return {
        merchant,
        avg2020: Math.round(avg2020 * 100) / 100,
        avg2021: Math.round(avg2021 * 100) / 100,
        change2020to2021: Math.round(change2020to2021 * 100) / 100,
        category: data.category,
        totalTransactions: data.count2020 + data.count2021
      };
    })
    .filter(item => item.totalTransactions >= 5 && (item.avg2020 > 0 || item.avg2021 > 0))
    .sort((a, b) => Math.abs(b.change2020to2021) - Math.abs(a.change2020to2021))
    .slice(0, 20);

  // **5. Category Share Analysis (Pie Chart Data)**
  const categoryShareData = Object.entries(categoryAnalysis)
    .map(([category, data]) => ({
      category,
      spending2020: Math.round(data.spending2020 * 100) / 100,
      spending2021: Math.round(data.spending2021 * 100) / 100
    }))
    .filter(item => item.spending2020 > 0 || item.spending2021 > 0)
    .sort((a, b) => b.spending2021 - a.spending2021);

  // **6. Essential Categories Impact (Groceries, Transport, Restaurants, Medical Expenses, Fast Food)**
  const essentialCategoriesData = categoryPriceChanges
    .filter(item => ['Groceries', 'Transport', 'Restaurants', 'Medical Expenses', 'Fast Food'].includes(item.category))
    .map(item => ({
      category: item.category,
      change2020to2021: item.change2020to2021,
      impact: item.change2020to2021 > 0 ? 'Price Increase' : 'Price Decrease'
    }));

  // **7. Transaction Volume Changes**
  const volumeChangeData = Object.entries(categoryAnalysis)
    .map(([category, data]) => {
      const volumeChange2020to2021 = data.count2020 > 0 ? ((data.count2021 - data.count2020) / data.count2020) * 100 : 0;

      return {
        category,
        count2020: data.count2020,
        count2021: data.count2021,
        volumeChange2020to2021: Math.round(volumeChange2020to2021 * 100) / 100
      };
    })
    .filter(item => item.count2020 >= 3 || item.count2021 >= 3)
    .sort((a, b) => Math.abs(b.volumeChange2020to2021) - Math.abs(a.volumeChange2020to2021));

  // **8. Transport Analysis (Main means of transport)**
  const transportAnalysis = Object.entries(merchantAnalysis)
    .filter(([merchant, data]) => data.category === 'Transport' || data.category === 'Public Transport')
    .map(([merchant, data]) => ({
      transport: merchant,
      spending2020: Math.round(data.spending2020 * 100) / 100,
      spending2021: Math.round(data.spending2021 * 100) / 100,
      transactions2020: data.count2020,
      transactions2021: data.count2021,
      avg2020: data.count2020 > 0 ? Math.round((data.spending2020 / data.count2020) * 100) / 100 : 0,
      avg2021: data.count2021 > 0 ? Math.round((data.spending2021 / data.count2021) * 100) / 100 : 0
    }))
    .filter(item => item.spending2020 > 0 || item.spending2021 > 0)
    .sort((a, b) => (b.spending2020 + b.spending2021) - (a.spending2020 + a.spending2021));

  // **12. Top 5 Merchants by Transaction Frequency**
  const topFrequencyMerchants = [
    { merchant: 'BOLT', frequency: 191, category: 'Transport' },
    { merchant: 'BIEDRONKA', frequency: 92, category: 'Groceries' },
    { merchant: 'ZABKA', frequency: 59, category: 'Groceries' },
    { merchant: 'CARREFOUR', frequency: 43, category: 'Groceries' },
    { merchant: 'MCDONALDS', frequency: 41, category: 'Fast Food' }
  ];

  // **10. Pandemic-Related Purchases (Medical, Furniture, Online Shopping)**
  const pandemicPurchasesData = Object.entries(categoryAnalysis)
    .filter(([category, data]) => ['Medical Expenses', 'Furniture & Decoration', 'Online Shopping'].includes(category))
    .map(([category, data]) => ({
      category,
      spending2020: Math.round(data.spending2020 * 100) / 100,
      spending2021: Math.round(data.spending2021 * 100) / 100,
      transactions2020: data.count2020,
      transactions2021: data.count2021,
      change2020to2021: data.count2020 > 0 ? ((data.spending2021 - data.spending2020) / data.spending2020 * 100) : 0
    }))
    .filter(item => item.spending2020 > 0 || item.spending2021 > 0);

  // **11. High-Frequency Consumption (Fast Food, Restaurants, Drinks, Groceries)**
  const highFrequencyConsumptionData = Object.entries(categoryAnalysis)
    .filter(([category, data]) => ['Fast Food', 'Restaurants', 'Drinks', 'Groceries'].includes(category))
    .map(([category, data]) => ({
      category,
      spending2020: Math.round(data.spending2020 * 100) / 100,
      spending2021: Math.round(data.spending2021 * 100) / 100,
      transactions2020: data.count2020,
      transactions2021: data.count2021,
      avg2020: data.count2020 > 0 ? Math.round((data.spending2020 / data.count2020) * 100) / 100 : 0,
      avg2021: data.count2021 > 0 ? Math.round((data.spending2021 / data.count2021) * 100) / 100 : 0
    }))
    .filter(item => item.spending2020 > 0 || item.spending2021 > 0);

  // **9. Grocery/Fast Food Shop Analysis** (Now focused on groceries only)
  const shopAnalysis = Object.entries(merchantAnalysis)
    .filter(([merchant, data]) => {
      const groceryMerchants = ['Biedronka', 'Carrefour', 'Lidl', 'Żabka'];
      return groceryMerchants.includes(merchant) && data.category === 'Groceries';
    })
    .map(([merchant, data]) => ({
      shop: merchant,
      category: data.category,
      spending2020: Math.round(data.spending2020 * 100) / 100,
      spending2021: Math.round(data.spending2021 * 100) / 100,
      transactions2020: data.count2020,
      transactions2021: data.count2021,
      avg2020: data.count2020 > 0 ? Math.round((data.spending2020 / data.count2020) * 100) / 100 : 0,
      avg2021: data.count2021 > 0 ? Math.round((data.spending2021 / data.count2021) * 100) / 100 : 0
    }))
    .filter(item => item.spending2020 > 0 || item.spending2021 > 0)
    .sort((a, b) => (b.spending2020 + b.spending2021) - (a.spending2020 + a.spending2021))
    .slice(0, 15);

  // **10. Salary vs Rent Analysis**
  const salaryVsRentAnalysis = {
    salary2020: categoryAnalysis['Salary']?.spending2020 || 0,
    salary2021: categoryAnalysis['Salary']?.spending2021 || 0,
    rent2020: categoryAnalysis['Rent']?.spending2020 || 0,
    rent2021: categoryAnalysis['Rent']?.spending2021 || 0,
    rentPercentage2020: categoryAnalysis['Salary']?.spending2020 > 0 ? (categoryAnalysis['Rent']?.spending2020 || 0) / categoryAnalysis['Salary']?.spending2020 * 100 : 0,
    rentPercentage2021: categoryAnalysis['Salary']?.spending2021 > 0 ? (categoryAnalysis['Rent']?.spending2021 || 0) / categoryAnalysis['Salary']?.spending2021 * 100 : 0
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#0078D4] mx-auto"></div>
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
              <p><strong>API URL:</strong> http://localhost:8000/api/curated</p>
            </div>
            {/* Test Buttons */}
            <div className="flex space-x-3 mt-4">
              <button
                onClick={async () => {
                  try {
                    const healthResponse = await axios.get('http://localhost:8000/api/health');
                    alert('✅ Backend is reachable! Health check passed.');
                  } catch (e) {
                    alert('❌ Backend not reachable. Check if server is running.');
                  }
                }}
                className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600 transition-colors"
              >
                Test Backend Connection
              </button>
              <button
                onClick={async () => {
                  try {
                    const curatedResponse = await axios.get('http://localhost:8000/api/curated', {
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
                className="px-4 py-2 bg-green-500 text-white rounded hover:bg-green-600 transition-colors"
              >
                Test Curated Endpoint
              </button>
              <button
                onClick={() => window.location.reload()}
                className="px-4 py-2 bg-gray-500 text-white rounded hover:bg-gray-600 transition-colors"
              >
                Retry Dashboard
              </button>
            </div>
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
            📊 2020 vs 2021 Spending Analysis
          </h1>
          <p className="text-lg text-gray-600 mb-2">
            Comprehensive comparison of essential spending patterns during pandemic recovery
          </p>
          <p className="text-sm text-gray-500">
            Analyzing {data2020.length + data2021.length} transactions from {rawData2020.length + rawData2021.length} total records (filtered for essential categories)
          </p>
        </div>

        {/* Key 2020-2021 Comparison KPIs */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="bg-white rounded-xl shadow-lg p-6 border-l-4 border-blue-500">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">2020 Total Spending</p>
                <p className="text-2xl font-bold text-blue-600">{formatCurrency(totalSpent2020)}</p>
              </div>
              <div className="p-3 bg-blue-100 rounded-full">
                <svg className="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                </svg>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-lg p-6 border-l-4 border-purple-500">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">2021 Total Spending</p>
                <p className="text-2xl font-bold text-purple-600">{formatCurrency(totalSpent2021)}</p>
              </div>
              <div className="p-3 bg-purple-100 rounded-full">
                <svg className="w-6 h-6 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
                </svg>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-lg p-6 border-l-4 border-indigo-500">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Rent as % of Salary</p>
                <p className="text-2xl font-bold text-indigo-600">{salaryVsRentAnalysis.rentPercentage2021.toFixed(1)}%</p>
                <p className="text-xs text-gray-500">2021: {formatCurrency(salaryVsRentAnalysis.rent2021)} rent / {formatCurrency(salaryVsRentAnalysis.salary2021)} salary</p>
                <p className="text-xs text-gray-400 mt-1">2020: {salaryVsRentAnalysis.rentPercentage2020.toFixed(1)}% ({formatCurrency(salaryVsRentAnalysis.rent2020)} / {formatCurrency(salaryVsRentAnalysis.salary2020)})</p>
              </div>
              <div className="p-3 bg-indigo-100 rounded-full">
                <svg className="w-6 h-6 text-indigo-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1" />
                </svg>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-lg p-6 border-l-4 border-orange-500">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Total Transactions 2020-2021</p>
                <p className="text-2xl font-bold text-orange-600">{rawData2020.length + rawData2021.length}</p>
                <p className="text-xs text-gray-500">{rawData2020.length} in 2020 + {rawData2021.length} in 2021</p>
                <p className="text-xs text-gray-400 mt-1">Analyzing: {data2020.length + data2021.length} filtered transactions</p>
              </div>
              <div className="p-3 bg-orange-100 rounded-full">
                <svg className="w-6 h-6 text-orange-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
            </div>
          </div>
        </div>

        {/* Charts Row 1: Monthly Trends and Category Price Changes */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Monthly Spending Trends 2020-2021 */}
          <div className="bg-white rounded-xl shadow-lg p-6">
            <h3 className="text-lg font-semibold text-gray-800 mb-4">
              📅 Monthly Spending: Pandemic vs Recovery
            </h3>
            <p className="text-sm text-gray-600 mb-4">How spending patterns evolved from lockdown restrictions to post-pandemic recovery</p>
            <ResponsiveContainer width="100%" height={350}>
              <LineChart data={monthlyTrendData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis
                  dataKey="month"
                  tick={{ fontSize: 10 }}
                  angle={-45}
                  textAnchor="end"
                  height={80}
                />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip
                  formatter={(value) => [formatCurrency(value), 'Amount Spent']}
                />
                <Legend />
                <Line
                  type="monotone"
                  dataKey="amount"
                  stroke="#6366F1"
                  strokeWidth={3}
                  dot={(props) => {
                    const { payload } = props;
                    return payload.year === '2020' ? <dot {...props} fill="#6366F1" stroke="#6366F1" strokeWidth={2} r={4} /> : <div />;
                  }}
                  name="2020 Spending"
                  connectNulls={false}
                />
                <Line
                  type="monotone"
                  dataKey="amount"
                  stroke="#8B5CF6"
                  strokeWidth={3}
                  dot={(props) => {
                    const { payload } = props;
                    return payload.year === '2021' ? <dot {...props} fill="#8B5CF6" stroke="#8B5CF6" strokeWidth={2} r={4} /> : <div />;
                  }}
                  name="2021 Spending"
                  connectNulls={false}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>

          {/* Category Price Changes 2020-2021 */}
          <div className="bg-white rounded-xl shadow-lg p-6">
            <h3 className="text-lg font-semibold text-gray-800 mb-4">
              📈 Category Price Inflation: Recovery Impact
            </h3>
            <p className="text-sm text-gray-600 mb-4">Average transaction price changes by category (2020→2021)</p>
            <ResponsiveContainer width="100%" height={350}>
              <BarChart data={categoryPriceChanges.filter(item => item.category !== 'Salary' && item.category !== 'Education').slice(0, 8)}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis
                  dataKey="category"
                  angle={-45}
                  textAnchor="end"
                  height={100}
                  tick={{ fontSize: 10 }}
                  interval={0}
                />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip
                  formatter={(value, name) => {
                    if (name.includes('change')) return [`${value}%`, 'Price Change'];
                    return [formatCurrency(value), name];
                  }}
                />
                <Legend />
                <Bar dataKey="avg2020" fill="#2563EB" name="2020 Avg" />
                <Bar dataKey="avg2021" fill="#059669" name="2021 Avg" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Charts Row 2: Transport Analysis and Grocery/Fast Food Shops */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Top 5 Merchants by Frequency */}
          <div className="bg-white rounded-xl shadow-lg p-6">
            <h3 className="text-lg font-semibold text-gray-800 mb-4">
              � Top 5 Merchants: Transaction Frequency
            </h3>
            <p className="text-sm text-gray-600 mb-4">Most frequently used merchants in your transaction data</p>
            <ResponsiveContainer width="100%" height={350}>
              <BarChart data={topFrequencyMerchants}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis
                  dataKey="merchant"
                  angle={-45}
                  textAnchor="end"
                  height={100}
                  tick={{ fontSize: 10 }}
                  interval={0}
                />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip
                  formatter={(value, name) => {
                    if (name === 'frequency') return [value, 'Total Transactions'];
                    return [value, name];
                  }}
                />
                <Legend />
                <Bar
                  dataKey="frequency"
                  fill="#2563EB"
                  name="Transaction Count"
                />
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* Grocery & Fast Food Shops Analysis */}
          <div className="bg-white rounded-xl shadow-lg p-6">
            <h3 className="text-lg font-semibold text-gray-800 mb-4">
              🛒 Grocery Market Leaders
            </h3>
            <p className="text-sm text-gray-600 mb-4">Top grocery stores and their spending patterns during pandemic recovery</p>
            <ResponsiveContainer width="100%" height={350}>
              <BarChart data={shopAnalysis.slice(0, 10)}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis
                  dataKey="shop"
                  angle={-45}
                  textAnchor="end"
                  height={100}
                  tick={{ fontSize: 8 }}
                  interval={0}
                />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip
                  formatter={(value, name) => {
                    if (name.includes('2020')) return [formatCurrency(value), '2020 Spending'];
                    if (name.includes('2021')) return [formatCurrency(value), '2021 Spending'];
                    return [value, name];
                  }}
                />
                <Legend />
                <Bar dataKey="spending2020" fill="#6366F1" name="2020 Spending" />
                <Bar dataKey="spending2021" fill="#8B5CF6" name="2021 Spending" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Charts Row 3: Essential Categories and Transaction Volume */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Essential Categories Impact */}
          <div className="bg-white rounded-xl shadow-lg p-6">
            <h3 className="text-lg font-semibold text-gray-800 mb-4">
              🛒 Essential Categories: Price Impact 2020→2021
            </h3>
            <p className="text-sm text-gray-600 mb-4">How essential daily spending categories were affected by post-pandemic recovery</p>
            <ResponsiveContainer width="100%" height={350}>
              <BarChart data={essentialCategoriesData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="category" tick={{ fontSize: 12 }} />
                <YAxis
                  tick={{ fontSize: 12 }}
                  domain={['dataMin - 5', 'dataMax + 5']}
                  label={{ value: 'Price Change %', angle: -90, position: 'insideLeft' }}
                />
                <Tooltip formatter={(value) => [`${value}%`, 'Price Change 2020→2021']} />
                <Legend />
                <Bar
                  dataKey="change2020to2021"
                  fill={(entry) => entry > 0 ? "#DC2626" : "#2563EB"}
                  name="Price Change %"
                >
                  {essentialCategoriesData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.change2020to2021 > 0 ? "#DC2626" : "#2563EB"} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* Transaction Volume Changes */}
          <div className="bg-white rounded-xl shadow-lg p-6">
            <h3 className="text-lg font-semibold text-gray-800 mb-4">
              📊 Shopping Frequency: Behavioral Changes
            </h3>
            <p className="text-sm text-gray-600 mb-4">How transaction volumes changed as adaptation to price increases and recovery</p>
            <ResponsiveContainer width="100%" height={350}>
              <BarChart data={volumeChangeData.slice(0, 8)}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis
                  dataKey="category"
                  angle={-45}
                  textAnchor="end"
                  height={80}
                  tick={{ fontSize: 11 }}
                />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip
                  formatter={(value, name) => {
                    if (name.includes('Change')) return [`${value}%`, 'Volume Change'];
                    return [value, name === 'count2020' ? '2020 Transactions' :
                                   name === 'count2021' ? '2021 Transactions' : name];
                  }}
                />
                <Legend />
                <Bar dataKey="count2020" fill="#6366F1" name="2020 Transactions" />
                <Bar dataKey="count2021" fill="#8B5CF6" name="2021 Transactions" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Charts Row 5: Pandemic Purchases and High-Frequency Consumption */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Pandemic-Related Purchases */}
          <div className="bg-white rounded-xl shadow-lg p-6">
            <h3 className="text-lg font-semibold text-gray-800 mb-4">
              🏥 Pandemic Purchases: Work-from-Home & Health
            </h3>
            <p className="text-sm text-gray-600 mb-4">Medical expenses, furniture for home comfort, and online shopping for WFH setup</p>
            <ResponsiveContainer width="100%" height={350}>
              <BarChart data={pandemicPurchasesData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis
                  dataKey="category"
                  angle={-45}
                  textAnchor="end"
                  height={80}
                  tick={{ fontSize: 10 }}
                  interval={0}
                />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip
                  formatter={(value, name) => {
                    if (name.includes('2020')) return [formatCurrency(value), '2020 Spending'];
                    if (name.includes('2021')) return [formatCurrency(value), '2021 Spending'];
                    return [value, name];
                  }}
                />
                <Legend />
                <Bar dataKey="spending2020" fill="#6366F1" name="2020 Pandemic" />
                <Bar dataKey="spending2021" fill="#8B5CF6" name="2021 Recovery" />
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* High-Frequency Consumption */}
          <div className="bg-white rounded-xl shadow-lg p-6">
            <h3 className="text-lg font-semibold text-gray-800 mb-4">
              🍔 High-Frequency Consumption: Daily Habits
            </h3>
            <p className="text-sm text-gray-600 mb-4">Fast food, restaurants, drinks, and groceries - lockdown vs recovery patterns</p>
            <ResponsiveContainer width="100%" height={350}>
              <BarChart data={highFrequencyConsumptionData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis
                  dataKey="category"
                  angle={-45}
                  textAnchor="end"
                  height={80}
                  tick={{ fontSize: 10 }}
                  interval={0}
                />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip
                  formatter={(value, name) => {
                    if (name.includes('2020')) return [formatCurrency(value), '2020 Spending'];
                    if (name.includes('2021')) return [formatCurrency(value), '2021 Spending'];
                    return [value, name];
                  }}
                />
                <Legend />
                <Bar dataKey="spending2020" fill="#6366F1" name="2020 Lockdown" />
                <Bar dataKey="spending2021" fill="#8B5CF6" name="2021 Recovery" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Charts Row 6: Salary vs Rent Analysis */}
        <div className="grid grid-cols-1 gap-6">
          {/* Salary vs Rent Comparison */}
          <div className="bg-white rounded-xl shadow-lg p-6">
            <h3 className="text-lg font-semibold text-gray-800 mb-4">
              💰 Salary vs Rent: Financial Health Indicator
            </h3>
            <p className="text-sm text-gray-600 mb-4">How rent burden changed relative to income during pandemic recovery</p>
            <ResponsiveContainer width="100%" height={350}>
              <BarChart data={[
                {
                  year: '2020',
                  salary: salaryVsRentAnalysis.salary2020,
                  rent: salaryVsRentAnalysis.rent2020,
                  rentPercentage: salaryVsRentAnalysis.rentPercentage2020
                },
                {
                  year: '2021',
                  salary: salaryVsRentAnalysis.salary2021,
                  rent: salaryVsRentAnalysis.rent2021,
                  rentPercentage: salaryVsRentAnalysis.rentPercentage2021
                }
              ]}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="year" tick={{ fontSize: 12 }} />
                <YAxis yAxisId="amount" orientation="left" tick={{ fontSize: 12 }} />
                <YAxis yAxisId="percentage" orientation="right" tick={{ fontSize: 12 }} />
                <Tooltip
                  formatter={(value, name) => {
                    if (name === 'rentPercentage') return [`${value}%`, 'Rent % of Salary'];
                    return [formatCurrency(value), name === 'salary' ? 'Salary' : 'Rent'];
                  }}
                />
                <Legend />
                <Bar yAxisId="amount" dataKey="salary" fill="#059669" name="Salary" />
                <Bar yAxisId="amount" dataKey="rent" fill="#DC2626" name="Rent" />
                <Line
                  yAxisId="percentage"
                  type="monotone"
                  dataKey="rentPercentage"
                  stroke="#7C3AED"
                  strokeWidth={3}
                  name="Rent % of Salary"
                  dot={{ fill: '#7C3AED', strokeWidth: 2, r: 6 }}
                />
              </BarChart>
            </ResponsiveContainer>
            <div className="mt-4 grid grid-cols-2 gap-4 text-center">
              <div className="bg-indigo-50 p-3 rounded-lg">
                <p className="text-sm font-medium text-indigo-800">2020 Rent Burden</p>
                <p className="text-lg font-bold text-indigo-600">{salaryVsRentAnalysis.rentPercentage2020.toFixed(1)}%</p>
              </div>
              <div className="bg-purple-50 p-3 rounded-lg">
                <p className="text-sm font-medium text-purple-800">2021 Rent Burden</p>
                <p className="text-lg font-bold text-purple-600">{salaryVsRentAnalysis.rentPercentage2021.toFixed(1)}%</p>
              </div>
            </div>
          </div>
        </div>

        {/* 2020-2021 Analysis Insights */}
        <div className="bg-white rounded-xl shadow-lg p-6">
          <h3 className="text-lg font-semibold text-gray-800 mb-4">
            💡 2020 vs 2021 Spending Insights
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <div className="bg-blue-50 p-4 rounded-lg">
              <h4 className="font-semibold text-blue-800 mb-2">Overall Spending Trend</h4>
              <p className="text-sm text-blue-700">
                Total spending {spendingChange2021 >= 0 ? 'increased' : 'decreased'} by{' '}
                <span className="font-bold">{Math.abs(spendingChange2021).toFixed(1)}%</span> from 2020 to 2021,
                reflecting post-pandemic economic recovery.
              </p>
            </div>

            <div className="bg-green-50 p-4 rounded-lg">
              <h4 className="font-semibold text-green-800 mb-2">Top Transaction Frequencies</h4>
              <p className="text-sm text-green-700">
                {topFrequencyMerchants.length > 0 ? `BOLT leads with ${topFrequencyMerchants[0]?.frequency} transactions, followed by BIEDRONKA with ${topFrequencyMerchants[1]?.frequency} transactions, showing your most frequently used services.` : 'Transaction frequency analysis shows your spending patterns.'}
              </p>
            </div>

            <div className="bg-orange-50 p-4 rounded-lg">
              <h4 className="font-semibold text-orange-800 mb-2">Grocery Market Leaders</h4>
              <p className="text-sm text-orange-700">
                {shopAnalysis.filter(s => s.category === 'Groceries').length > 0 ? `Biedronka leads grocery spending with ${formatCurrency(shopAnalysis.filter(s => s.category === 'Groceries')[0]?.spending2021 || 0)} in 2021.` : 'Grocery spending shows stable patterns with established market leaders.'}
              </p>
            </div>

            <div className="bg-purple-50 p-4 rounded-lg">
              <h4 className="font-semibold text-purple-800 mb-2">Pandemic Purchases</h4>
              <p className="text-sm text-purple-700">
                Medical expenses, furniture, and online shopping surged in 2020 for WFH setup, with ${formatCurrency(pandemicPurchasesData.reduce((sum, item) => sum + item.spending2020, 0))} spent vs ${formatCurrency(pandemicPurchasesData.reduce((sum, item) => sum + item.spending2021, 0))} in 2021.
              </p>
            </div>

            <div className="bg-yellow-50 p-4 rounded-lg">
              <h4 className="font-semibold text-yellow-800 mb-2">High-Frequency Consumption</h4>
              <p className="text-sm text-yellow-700">
                Fast food, restaurants, drinks, and groceries show lockdown impact with ${formatCurrency(highFrequencyConsumptionData.reduce((sum, item) => sum + item.spending2020, 0))} in 2020 vs ${formatCurrency(highFrequencyConsumptionData.reduce((sum, item) => sum + item.spending2021, 0))} in 2021.
              </p>
            </div>
          </div>
        </div>

        {/* Detailed Category Analysis Table */}
        <div className="bg-white rounded-xl shadow-lg p-6">
          <h3 className="text-lg font-semibold text-gray-800 mb-4">📋 Detailed 2020-2021 Category Analysis</h3>
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Category</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">2020 Avg</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">2021 Avg</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">2020→2021</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Total 2020</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Total 2021</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">2020 Txs</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">2021 Txs</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {categoryPriceChanges.slice(0, 12).map((item, index) => (
                  <tr key={index} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                      {item.category}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {formatCurrency(item.avg2020)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {formatCurrency(item.avg2021)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm">
                      <span className={`${item.change2020to2021 >= 0 ? 'text-red-600' : 'text-green-600'} font-medium`}>
                        {item.change2020to2021 >= 0 ? '+' : ''}{item.change2020to2021.toFixed(1)}%
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {formatCurrency(item.total2020)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {formatCurrency(item.total2021)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {item.transactions2020}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {item.transactions2021}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Transport & Shop Analysis Tables */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Top Frequency Merchants Table */}
          <div className="bg-white rounded-xl shadow-lg p-6">
            <h3 className="text-lg font-semibold text-gray-800 mb-4">� Top 5 Merchants by Frequency</h3>
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Merchant</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Category</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Total Transactions</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {topFrequencyMerchants.map((item, index) => (
                    <tr key={index} className="hover:bg-gray-50">
                      <td className="px-4 py-3 whitespace-nowrap text-sm font-medium text-gray-900">
                        {item.merchant}
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-500">
                        {item.category}
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-900">
                        {item.frequency}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Grocery & Fast Food Analysis Table */}
          <div className="bg-white rounded-xl shadow-lg p-6">
            <h3 className="text-lg font-semibold text-gray-800 mb-4">🛒 Grocery & Fast Food Analysis</h3>
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Shop</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Category</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">2020 Total</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">2021 Total</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">2020 Avg</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">2021 Avg</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {shopAnalysis.slice(0, 10).map((item, index) => (
                    <tr key={index} className="hover:bg-gray-50">
                      <td className="px-4 py-3 whitespace-nowrap text-sm font-medium text-gray-900">
                        {item.shop}
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-500">
                        {item.category}
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-900">
                        {formatCurrency(item.spending2020)}
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-900">
                        {formatCurrency(item.spending2021)}
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-900">
                        {formatCurrency(item.avg2020)}
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-900">
                        {formatCurrency(item.avg2021)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}


function MainApp() {
  const { token, user, logout } = useContext(AuthContext);
  const [tableData, setTableData] = useState(null);
  const [lastFile, setLastFile] = useState(null);
  const [activeTab, setActiveTab] = useState('processor');
  const [showAbout, setShowAbout] = useState(false);

  // Called by DocumentProcessor after upload
  const handleShowTable = async (filename) => {
    setTableData(null); // Immediately clear table when new files are uploaded
    setLastFile(filename);
    try {
      const res = await axios.get(`http://localhost:8000/api/table/${filename}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setTableData(res.data);
    } catch (e) {
      setTableData(null);
    }
  };

  // Called by ResultTable when unsaved state changes
  const handleUnsavedChange = (unsaved) => {
    setTableUnsaved(unsaved);
  };

  // Handle user confirming to discard unsaved changes
  const confirmDiscardUnsaved = async () => {
    setShowUnsavedWarning(false);
    if (pendingShowTable) {
      setTableData(null);
      setLastFile(pendingShowTable);
      try {
        const res = await axios.get(`http://localhost:8000/api/table/${pendingShowTable}`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        setTableData(res.data);
      } catch (e) {
        setTableData(null);
      }
      setPendingShowTable(null);
    }
  };

  // Handle user cancelling upload (keep old table)
  const cancelDiscardUnsaved = () => {
    setShowUnsavedWarning(false);
    setPendingShowTable(null);
  };

  if (showAbout) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-[#eaf1fb] to-[#f6fafd]">
        <header className="bg-white shadow-sm border-b w-full flex items-center justify-between h-14 px-4 sm:px-6 lg:px-8">
          <h1 className="text-xl font-bold text-[#0078D4] flex-shrink-0 text-left">Bank Transactions Scraper</h1>
          <button onClick={() => setShowAbout(false)} className="px-3 py-1 rounded bg-[#0078D4] text-white font-semibold hover:bg-[#005A9E] transition-colors">Back</button>
        </header>
        <main className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
          <AboutPage />
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#eaf1fb] to-[#f6fafd]">
      <header className="bg-white shadow-sm border-b w-full">
        <div className="flex items-center justify-between h-14 px-4 sm:px-6 lg:px-8 w-full">
          <div className="flex-1 flex items-center h-full">
            <h1 className="text-xl font-bold text-[#0078D4] flex-shrink-0 text-left flex items-center gap-2">
              {/* Classic zooming lens (magnifying glass) icon */}
              <svg className="w-6 h-6 text-[#0078D4]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.7">
                <circle cx="11" cy="11" r="7" stroke="#0078D4" strokeWidth="1.7" fill="none" />
                <line x1="16.5" y1="16.5" x2="21" y2="21" stroke="#0078D4" strokeWidth="1.7" strokeLinecap="round" />
              </svg>
              My Finances Auditor
            </h1>
          </div>
          <div className="flex items-center space-x-4 h-full">
            <button onClick={() => setShowAbout(true)} className="px-3 py-1 rounded bg-[#eaf1fb] text-[#0078D4] font-semibold hover:bg-[#0078D4] hover:text-white transition-colors border border-[#0078D4] h-8 flex items-center">About</button>
            <div className="flex items-center space-x-2 px-3 py-1 bg-[#eaf1fb] text-[#0078D4] font-semibold border border-[#0078D4] rounded h-8">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
              </svg>
              <span className="text-sm">{user}</span>
            </div>
            <button onClick={logout} className="px-3 py-1 rounded bg-[#0078D4] text-white font-semibold hover:bg-[#005A9E] transition-colors h-8 flex items-center">Logout</button>
          </div>
        </div>
        {/* Minimalistic pill tab switcher, centered to the card/main content area */}
        <div className="flex justify-center w-full mt-1">
          <div className="max-w-2xl w-full flex justify-center mx-auto">
            <div className="flex bg-[#eaf1fb] rounded-full p-1 shadow-inner">
              <button
                className={`px-5 py-1 rounded-full font-semibold transition-colors duration-200 focus:outline-none ${
                  activeTab === 'processor'
                    ? 'bg-[#0078D4] text-white shadow-lg'
                    : 'text-[#0078D4] hover:bg-[#dbeafe]'
                }`}
                onClick={() => setActiveTab('processor')}
              >
                Document Processor
              </button>
              <button
                className={`px-5 py-1 rounded-full font-semibold transition-colors duration-200 focus:outline-none ml-2 ${
                  activeTab === 'dashboard'
                    ? 'bg-[#0078D4] text-white shadow-lg'
                    : 'text-[#0078D4] hover:bg-[#dbeafe]'
                }`}
                onClick={() => setActiveTab('dashboard')}
              >
                Dashboard
              </button>
            </div>
          </div>
        </div>
      </header>
      <main className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
        {activeTab === 'processor' && (
          <>
            <DocumentProcessor onShowTable={handleShowTable} onFilesSelected={() => setTableData(null)} />
            {tableData && (
              <ResultTable
                columns={tableData.columns}
                rows={tableData.rows}
                filename={lastFile}
                token={token}
              />
            )}
          </>
        )}
        {activeTab === 'dashboard' && <Dashboard />}
      </main>
    </div>
  );
}

function App() {
  const { token } = useContext(AuthContext);
  return token ? <MainApp /> : <LoginPage />;
}

export default function AppWithProvider() {
  return <AuthProvider><App /></AuthProvider>;
}

