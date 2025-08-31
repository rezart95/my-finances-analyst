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

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884D8'];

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

  // Filter data for complete years (2020 and 2021)
  const data2020 = data.filter(tx => tx.transaction_date && tx.transaction_date.startsWith('2020'));
  const data2021 = data.filter(tx => tx.transaction_date && tx.transaction_date.startsWith('2021'));
  
  // Calculate main KPIs for both years
  const totalSpent2020 = data2020.reduce((sum, tx) => sum + (tx.amount_spent || 0), 0);
  const totalSpent2021 = data2021.reduce((sum, tx) => sum + (tx.amount_spent || 0), 0);
  const spendingIncrease = totalSpent2021 - totalSpent2020;
  const spendingIncreasePercent = totalSpent2020 > 0 ? ((spendingIncrease / totalSpent2020) * 100) : 0;

  // **1. Year-over-Year Category Price Analysis**
  const categoryAnalysis = {};
  
  // Process 2020 data
  data2020.forEach(tx => {
    if (tx.category && tx.amount_spent) {
      if (!categoryAnalysis[tx.category]) {
        categoryAnalysis[tx.category] = { spending2020: 0, spending2021: 0, count2020: 0, count2021: 0 };
      }
      categoryAnalysis[tx.category].spending2020 += tx.amount_spent;
      categoryAnalysis[tx.category].count2020 += 1;
    }
  });
  
  // Process 2021 data
  data2021.forEach(tx => {
    if (tx.category && tx.amount_spent) {
      if (!categoryAnalysis[tx.category]) {
        categoryAnalysis[tx.category] = { spending2020: 0, spending2021: 0, count2020: 0, count2021: 0 };
      }
      categoryAnalysis[tx.category].spending2021 += tx.amount_spent;
      categoryAnalysis[tx.category].count2021 += 1;
    }
  });

  // Calculate price increases by category
  const priceIncreaseByCategory = Object.entries(categoryAnalysis)
    .map(([category, data]) => {
      const avg2020 = data.count2020 > 0 ? data.spending2020 / data.count2020 : 0;
      const avg2021 = data.count2021 > 0 ? data.spending2021 / data.count2021 : 0;
      const increasePercent = avg2020 > 0 ? ((avg2021 - avg2020) / avg2020) * 100 : 0;
      
      return {
        category,
        avg2020: Math.round(avg2020 * 100) / 100,
        avg2021: Math.round(avg2021 * 100) / 100,
        increasePercent: Math.round(increasePercent * 100) / 100,
        totalSpent2020: Math.round(data.spending2020 * 100) / 100,
        totalSpent2021: Math.round(data.spending2021 * 100) / 100,
        transactions2020: data.count2020,
        transactions2021: data.count2021
      };
    })
    .filter(item => item.transactions2020 >= 3 && item.transactions2021 >= 3) // Only categories with sufficient data
    .sort((a, b) => Math.abs(b.increasePercent) - Math.abs(a.increasePercent));

  // **2. Merchant Price Comparison (Top merchants only)**
  const merchantAnalysis = {};
  
  // Helper function to clean merchant names
  const cleanMerchantName = (description) => {
    if (!description) return 'Unknown';
    
    let cleaned = description.toUpperCase();
    
    // Group similar merchants
    if (cleaned.includes('MCDONALDS') || cleaned.includes('MC DONALDS')) return 'McDonald\'s';
    if (cleaned.includes('ZABKA')) return 'Żabka';
    if (cleaned.includes('KFC')) return 'KFC';
    if (cleaned.includes('LIDL')) return 'Lidl';
    if (cleaned.includes('BIEDRONKA')) return 'Biedronka';
    if (cleaned.includes('IKEA')) return 'IKEA';
    if (cleaned.includes('MEDIA MARKT')) return 'Media Markt';
    if (cleaned.includes('STARBUCKS')) return 'Starbucks';
    if (cleaned.includes('SUBWAY')) return 'Subway';
    if (cleaned.includes('BOLT')) return 'Bolt';
    if (cleaned.includes('WIZZ AIR') || cleaned.includes('WIZZAIR')) return 'Wizz Air';
    
    // Return first 15 characters for other merchants
    return cleaned.substring(0, 15);
  };

  // Process all transactions for merchant analysis
  [...data2020, ...data2021].forEach(tx => {
    if (tx.description && tx.amount_spent) {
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
        merchantAnalysis[merchant].spending2020 += tx.amount_spent;
        merchantAnalysis[merchant].count2020 += 1;
      } else {
        merchantAnalysis[merchant].spending2021 += tx.amount_spent;
        merchantAnalysis[merchant].count2021 += 1;
      }
    }
  });

  const merchantPriceComparison = Object.entries(merchantAnalysis)
    .map(([merchant, data]) => {
      const avg2020 = data.count2020 > 0 ? data.spending2020 / data.count2020 : 0;
      const avg2021 = data.count2021 > 0 ? data.spending2021 / data.count2021 : 0;
      const increasePercent = avg2020 > 0 ? ((avg2021 - avg2020) / avg2020) * 100 : 0;
      
      return {
        merchant,
        avg2020: Math.round(avg2020 * 100) / 100,
        avg2021: Math.round(avg2021 * 100) / 100,
        increasePercent: Math.round(increasePercent * 100) / 100,
        category: data.category,
        totalTransactions: data.count2020 + data.count2021
      };
    })
    .filter(item => item.totalTransactions >= 6 && item.avg2020 > 0 && item.avg2021 > 0)
    .sort((a, b) => Math.abs(b.increasePercent) - Math.abs(a.increasePercent))
    .slice(0, 12);

  // **3. Monthly Spending Trend Comparison**
  const monthlySpending = {};
  
  // Initialize all months
  for (let year of [2020, 2021]) {
    for (let month = 1; month <= 12; month++) {
      const monthKey = `${year}-${month.toString().padStart(2, '0')}`;
      monthlySpending[monthKey] = 0;
    }
  }
  
  // Aggregate spending by month
  [...data2020, ...data2021].forEach(tx => {
    if (tx.transaction_date && tx.amount_spent) {
      const monthKey = tx.transaction_date.substring(0, 7); // YYYY-MM
      if (monthlySpending.hasOwnProperty(monthKey)) {
        monthlySpending[monthKey] += tx.amount_spent;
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

  // **4. Most Impacted Essential Categories**
  const essentialCategories = ['Groceries', 'Fast Food', 'Transport', 'Utilities', 'Dinner'];
  const essentialImpactData = priceIncreaseByCategory
    .filter(item => essentialCategories.includes(item.category))
    .map(item => ({
      category: item.category,
      increase: item.increasePercent,
      impact: item.increasePercent > 0 ? 'Price Increase' : 'Price Decrease'
    }));

  // **5. Transaction Volume Changes**
  const volumeAnalysis = {};
  
  // Count transactions by category for both years
  [...data2020, ...data2021].forEach(tx => {
    if (tx.category && tx.amount_spent) {
      const year = tx.transaction_date.startsWith('2020') ? '2020' : '2021';
      
      if (!volumeAnalysis[tx.category]) {
        volumeAnalysis[tx.category] = { count2020: 0, count2021: 0 };
      }
      
      if (year === '2020') {
        volumeAnalysis[tx.category].count2020 += 1;
      } else {
        volumeAnalysis[tx.category].count2021 += 1;
      }
    }
  });

  const volumeChangeData = Object.entries(volumeAnalysis)
    .map(([category, data]) => {
      const changePercent = data.count2020 > 0 ? ((data.count2021 - data.count2020) / data.count2020) * 100 : 0;
      return {
        category,
        count2020: data.count2020,
        count2021: data.count2021,
        changePercent: Math.round(changePercent * 100) / 100
      };
    })
    .filter(item => item.count2020 >= 3 && item.count2021 >= 3)
    .sort((a, b) => Math.abs(b.changePercent) - Math.abs(a.changePercent));

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#0078D4] mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading dashboard...</p>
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
            Price Increase Analysis: 2020 vs 2021
          </h1>
          <p className="text-lg text-gray-600">
            Understanding how COVID-19 pandemic affected your spending patterns and costs
          </p>
        </div>

        {/* Key Insights KPIs */}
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

          <div className="bg-white rounded-xl shadow-lg p-6 border-l-4 border-orange-500">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">2021 Total Spending</p>
                <p className="text-2xl font-bold text-orange-600">{formatCurrency(totalSpent2021)}</p>
              </div>
              <div className="p-3 bg-orange-100 rounded-full">
                <svg className="w-6 h-6 text-orange-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
                </svg>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-lg p-6 border-l-4 border-red-500">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Total Increase</p>
                <p className={`text-2xl font-bold ${spendingIncrease >= 0 ? 'text-red-600' : 'text-green-600'}`}>
                  {spendingIncrease >= 0 ? '+' : ''}{formatCurrency(spendingIncrease)}
                </p>
              </div>
              <div className="p-3 bg-red-100 rounded-full">
                <svg className="w-6 h-6 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1" />
                </svg>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-lg p-6 border-l-4 border-purple-500">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Spending Increase</p>
                <p className={`text-2xl font-bold ${spendingIncreasePercent >= 0 ? 'text-red-600' : 'text-green-600'}`}>
                  {spendingIncreasePercent >= 0 ? '+' : ''}{spendingIncreasePercent.toFixed(1)}%
                </p>
              </div>
              <div className="p-3 bg-purple-100 rounded-full">
                <svg className="w-6 h-6 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 8v8m-4-5v5m-4-2v2m-2 4h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
              </div>
            </div>
          </div>
        </div>

        {/* Charts Row 1: Category Price Increases and Monthly Trends */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Category Price Increases */}
          <div className="bg-white rounded-xl shadow-lg p-6">
            <h3 className="text-lg font-semibold text-gray-800 mb-4">
              📈 Which Categories Got More Expensive?
            </h3>
            <p className="text-sm text-gray-600 mb-4">Average transaction amount comparison between 2020 and 2021</p>
            <ResponsiveContainer width="100%" height={350}>
              <BarChart data={priceIncreaseByCategory.slice(0, 8)}>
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
                    if (name === 'increasePercent') return [`${value}%`, 'Price Change'];
                    return [formatCurrency(value), name];
                  }}
                />
                <Legend />
                <Bar dataKey="avg2020" fill="#3B82F6" name="2020 Avg" />
                <Bar dataKey="avg2021" fill="#F97316" name="2021 Avg" />
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* Monthly Spending Comparison */}
          <div className="bg-white rounded-xl shadow-lg p-6">
            <h3 className="text-lg font-semibold text-gray-800 mb-4">
              📅 Monthly Spending: 2020 vs 2021
            </h3>
            <p className="text-sm text-gray-600 mb-4">How your monthly spending patterns changed</p>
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
                  stroke="#3B82F6" 
                  strokeWidth={3}
                  dot={(props) => {
                    const { payload } = props;
                    const color = payload.year === '2020' ? '#3B82F6' : '#F97316';
                    return <dot {...props} fill={color} stroke={color} strokeWidth={2} r={4} />;
                  }}
                  name="Monthly Spending"
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Charts Row 2: Merchant Comparison and Essential Categories Impact */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Merchant Price Comparison */}
          <div className="bg-white rounded-xl shadow-lg p-6">
            <h3 className="text-lg font-semibold text-gray-800 mb-4">
              🏪 Which Stores Raised Prices the Most?
            </h3>
            <p className="text-sm text-gray-600 mb-4">Average transaction price changes at your most visited merchants</p>
            <ResponsiveContainer width="100%" height={350}>
              <BarChart data={merchantPriceComparison}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis 
                  dataKey="merchant" 
                  angle={-45} 
                  textAnchor="end" 
                  height={100} 
                  tick={{ fontSize: 9 }}
                  interval={0}
                />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip 
                  formatter={(value, name) => {
                    if (name === 'increasePercent') return [`${value}%`, 'Price Change'];
                    return [formatCurrency(value), name === 'avg2020' ? '2020 Average' : '2021 Average'];
                  }}
                />
                <Legend />
                <Bar dataKey="avg2020" fill="#10B981" name="2020 Price" />
                <Bar dataKey="avg2021" fill="#EF4444" name="2021 Price" />
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* Essential Categories Impact */}
          <div className="bg-white rounded-xl shadow-lg p-6">
            <h3 className="text-lg font-semibold text-gray-800 mb-4">
              🛒 Essential Categories Price Impact
            </h3>
            <p className="text-sm text-gray-600 mb-4">How essential daily spending categories were affected</p>
            <ResponsiveContainer width="100%" height={350}>
              <BarChart data={essentialImpactData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="category" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip formatter={(value) => [`${value}%`, 'Price Change']} />
                <Legend />
                <Bar 
                  dataKey="increase" 
                  fill={(entry) => entry > 0 ? "#EF4444" : "#10B981"}
                  name="Price Change %"
                >
                  {essentialImpactData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.increase > 0 ? "#EF4444" : "#10B981"} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Charts Row 3: Transaction Volume Changes */}
        <div className="grid grid-cols-1 gap-6">
          <div className="bg-white rounded-xl shadow-lg p-6">
            <h3 className="text-lg font-semibold text-gray-800 mb-4">
              📊 Did You Change Your Shopping Habits?
            </h3>
            <p className="text-sm text-gray-600 mb-4">Transaction volume changes by category (behavior adaptation to price increases)</p>
            <ResponsiveContainer width="100%" height={400}>
              <BarChart data={volumeChangeData}>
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
                    if (name === 'changePercent') return [`${value}%`, 'Volume Change'];
                    return [value, name === 'count2020' ? '2020 Transactions' : '2021 Transactions'];
                  }}
                />
                <Legend />
                <Bar dataKey="count2020" fill="#3B82F6" name="2020 Transactions" />
                <Bar dataKey="count2021" fill="#F97316" name="2021 Transactions" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Summary Insights */}
        <div className="bg-white rounded-xl shadow-lg p-6">
          <h3 className="text-lg font-semibold text-gray-800 mb-4">
            💡 Key Business Insights
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <div className="bg-blue-50 p-4 rounded-lg">
              <h4 className="font-semibold text-blue-800 mb-2">Overall Impact</h4>
              <p className="text-sm text-blue-700">
                Your total spending {spendingIncreasePercent >= 0 ? 'increased' : 'decreased'} by{' '}
                <span className="font-bold">{Math.abs(spendingIncreasePercent).toFixed(1)}%</span> from 2020 to 2021,
                representing a <span className="font-bold">{formatCurrency(Math.abs(spendingIncrease))}</span> change.
              </p>
            </div>
            
            <div className="bg-orange-50 p-4 rounded-lg">
              <h4 className="font-semibold text-orange-800 mb-2">Most Affected Category</h4>
              <p className="text-sm text-orange-700">
                {priceIncreaseByCategory.length > 0 ? (
                  <>
                    <span className="font-bold">{priceIncreaseByCategory[0].category}</span> saw the biggest change with{' '}
                    <span className="font-bold">
                      {priceIncreaseByCategory[0].increasePercent > 0 ? '+' : ''}
                      {priceIncreaseByCategory[0].increasePercent.toFixed(1)}%
                    </span> price change per transaction.
                  </>
                ) : (
                  'Not enough data for category analysis.'
                )}
              </p>
            </div>
            
            <div className="bg-green-50 p-4 rounded-lg">
              <h4 className="font-semibold text-green-800 mb-2">Behavioral Changes</h4>
              <p className="text-sm text-green-700">
                {volumeChangeData.length > 0 ? (
                  <>
                    You {volumeChangeData[0].changePercent > 0 ? 'increased' : 'decreased'} your{' '}
                    <span className="font-bold">{volumeChangeData[0].category}</span> transactions by{' '}
                    <span className="font-bold">{Math.abs(volumeChangeData[0].changePercent).toFixed(1)}%</span>,
                    suggesting adaptation to market changes.
                  </>
                ) : (
                  'Transaction patterns remained relatively stable.'
                )}
              </p>
            </div>
          </div>
        </div>

        {/* Detailed Data Table */}
        <div className="bg-white rounded-xl shadow-lg p-6">
          <h3 className="text-lg font-semibold text-gray-800 mb-4">📋 Detailed Category Analysis</h3>
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Category</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">2020 Avg</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">2021 Avg</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Price Change</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">2020 Total</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">2021 Total</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {priceIncreaseByCategory.slice(0, 10).map((item, index) => (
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
                      <span className={`${item.increasePercent >= 0 ? 'text-red-600' : 'text-green-600'} font-medium`}>
                        {item.increasePercent >= 0 ? '+' : ''}{item.increasePercent.toFixed(1)}%
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {formatCurrency(item.totalSpent2020)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {formatCurrency(item.totalSpent2021)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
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
