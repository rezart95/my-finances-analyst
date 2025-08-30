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

  // Calculate KPIs
  const totalSpent = data.reduce((sum, tx) => sum + (tx.amount_spent || 0), 0);
  const totalReceived = data.reduce((sum, tx) => sum + (tx.amount_received || 0), 0);
  const netAmount = totalReceived - totalSpent;
  const transactionCount = data.length;

  // Daily transaction frequency
  const dailyFrequency = {};
  data.forEach(tx => {
    if (tx.transaction_date) {
      const date = tx.transaction_date;
      dailyFrequency[date] = (dailyFrequency[date] || 0) + 1;
    }
  });
  const dailyFrequencyChart = Object.entries(dailyFrequency)
    .map(([date, count]) => ({ date, transactions: count }))
    .sort((a, b) => a.date.localeCompare(b.date))
    .slice(-30); // Last 30 days

  // Overall spending trend from earliest to latest date
  const spendingTrend = {};
  data.forEach(tx => {
    if (tx.transaction_date && tx.amount_spent) {
      const date = tx.transaction_date;
      spendingTrend[date] = (spendingTrend[date] || 0) + tx.amount_spent;
    }
  });

  const spendingTrendChart = Object.entries(spendingTrend)
    .map(([date, amount]) => ({
      date,
      amount: Math.round(amount * 100) / 100
    }))
    .sort((a, b) => a.date.localeCompare(b.date));

  // Transaction type breakdown
  const typeData = {};
  data.forEach(tx => {
    if (tx.transaction_type && tx.amount_spent) {
      typeData[tx.transaction_type] = (typeData[tx.transaction_type] || 0) + tx.amount_spent;
    }
  });
  const typeChartData = Object.entries(typeData)
    .map(([type, amount]) => ({ name: type, value: Math.round(amount * 100) / 100 }))
    .sort((a, b) => b.value - a.value);

  // Category analysis using actual category field from database
  const categorySpending = {};
  const categoryIncome = {};
  data.forEach(tx => {
    if (tx.category) {
      const category = tx.category;

      // Track spending by category
      if (tx.amount_spent) {
        categorySpending[category] = (categorySpending[category] || 0) + tx.amount_spent;
      }

      // Track income by category
      if (tx.amount_received) {
        categoryIncome[category] = (categoryIncome[category] || 0) + tx.amount_received;
      }
    }
  });

  // Prepare data for spending categories chart
  const spendingChartData = Object.entries(categorySpending)
    .map(([category, amount]) => ({ name: category, value: Math.round(amount * 100) / 100 }))
    .sort((a, b) => b.value - a.value);

  // Transaction frequency by category
  const categoryFrequency = {};
  data.forEach(tx => {
    if (tx.category) {
      categoryFrequency[tx.category] = (categoryFrequency[tx.category] || 0) + 1;
    }
  });

  const frequencyChartData = Object.entries(categoryFrequency)
    .map(([category, count]) => ({ category, transactions: count }))
    .sort((a, b) => b.transactions - a.transactions);

  // Largest individual transactions (spending only)
  const largestTransactions = data
    .filter(tx => tx.amount_spent)
    .map(tx => ({
      description: (tx.description || tx.beneficiary || 'N/A').substring(0, 30), // Truncate for chart
      amount: tx.amount_spent
    }))
    .sort((a, b) => b.amount - a.amount)
    .slice(0, 10);

  // Top spending by description (merchant/store)
  const descriptionData = {};
  data.forEach(tx => {
    if (tx.description && tx.amount_spent) {
      // Clean up description for better grouping (remove location details)
      let cleanDesc = tx.description;
      // Remove common location patterns
      cleanDesc = cleanDesc.replace(/\s+\d+\s+[A-Za-z\s]+$/, ''); // Remove "38 Warszaw" type endings
      cleanDesc = cleanDesc.replace(/\s+Z\d+\s+K\.\d+\s+[A-Z\s]+$/, ''); // Remove "Z6860 K.1 WARSZAW" type endings
      cleanDesc = cleanDesc.replace(/\s+\d{4}X+\d{4}$/, ''); // Remove card number endings
      
      // Group similar merchants
      if (cleanDesc.toLowerCase().includes('mcdonalds') || cleanDesc.toLowerCase().includes('mc donalds')) {
        cleanDesc = 'McDonalds';
      } else if (cleanDesc.toLowerCase().includes('zabka')) {
        cleanDesc = 'Żabka';
      } else if (cleanDesc.toLowerCase().includes('kfc')) {
        cleanDesc = 'KFC';
      } else if (cleanDesc.toLowerCase().includes('flixbus')) {
        cleanDesc = 'Flixbus';
      } else if (cleanDesc.toLowerCase().includes('wizz air') || cleanDesc.toLowerCase().includes('wizzair')) {
        cleanDesc = 'Wizz Air';
      } else if (cleanDesc.toLowerCase().includes('jana pawła ii') || cleanDesc.toLowerCase().includes('jana pawla ii')) {
        cleanDesc = 'Jana Pawła II';
      } else if (cleanDesc.toLowerCase().includes('fhg')) {
        cleanDesc = 'FHG';
      }
      
      descriptionData[cleanDesc] = (descriptionData[cleanDesc] || 0) + tx.amount_spent;
    }
  });
  const topDescriptions = Object.entries(descriptionData)
    .map(([description, amount]) => ({ description, amount: Math.round(amount * 100) / 100 }))
    .sort((a, b) => b.amount - a.amount)
    .slice(0, 10);

  // Income vs Expenses trend (daily data)
  const incomeExpenseTrend = {};
  data.forEach(tx => {
    if (tx.transaction_date) {
      const date = tx.transaction_date;
      if (!incomeExpenseTrend[date]) {
        incomeExpenseTrend[date] = { income: 0, expenses: 0 };
      }
      if (tx.amount_received) {
        incomeExpenseTrend[date].income += tx.amount_received;
      }
      if (tx.amount_spent) {
        incomeExpenseTrend[date].expenses += tx.amount_spent;
      }
    }
  });

  const incomeExpenseTrendChart = Object.entries(incomeExpenseTrend)
    .map(([date, amounts]) => ({
      date,
      income: Math.round(amounts.income * 100) / 100,
      expenses: Math.round(amounts.expenses * 100) / 100
    }))
    .sort((a, b) => a.date.localeCompare(b.date));

  // Average transaction amounts by type (fixed)
  const avgTransactionAmounts = {};
  const transactionCounts = {};
  data.forEach(tx => {
    if (tx.transaction_type && (tx.amount_spent || tx.amount_received)) {
      const amount = tx.amount_spent || tx.amount_received || 0;
      if (amount > 0) { // Only count transactions with positive amounts
        if (!avgTransactionAmounts[tx.transaction_type]) {
          avgTransactionAmounts[tx.transaction_type] = 0;
          transactionCounts[tx.transaction_type] = 0;
        }
        avgTransactionAmounts[tx.transaction_type] += amount;
        transactionCounts[tx.transaction_type] += 1;
      }
    }
  });
  const avgAmountChart = Object.entries(avgTransactionAmounts)
    .map(([type, total]) => ({
      type: type.length > 20 ? type.substring(0, 20) + '...' : type, // Truncate long type names
      average: Math.round((total / transactionCounts[type]) * 100) / 100,
      count: transactionCounts[type]
    }))
    .filter(item => item.count > 0) // Only show types with transactions
    .sort((a, b) => b.average - a.average);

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
        {/* KPI Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="bg-white rounded-xl shadow-lg p-6 border-l-4 border-red-500">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Total Spent</p>
                <p className="text-2xl font-bold text-red-600">{formatCurrency(totalSpent)}</p>
              </div>
              <div className="p-3 bg-red-100 rounded-full">
                <svg className="w-6 h-6 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
                </svg>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-lg p-6 border-l-4 border-green-500">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Total Received</p>
                <p className="text-2xl font-bold text-green-600">{formatCurrency(totalReceived)}</p>
              </div>
              <div className="p-3 bg-green-100 rounded-full">
                <svg className="w-6 h-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 17h8m0 0V9m0 8l-8-8-4 4-6-6" />
                </svg>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-lg p-6 border-l-4 border-blue-500">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Net Amount</p>
                <p className={`text-2xl font-bold ${netAmount >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                  {formatCurrency(netAmount)}
                </p>
              </div>
              <div className="p-3 bg-blue-100 rounded-full">
                <svg className="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1" />
                </svg>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-lg p-6 border-l-4 border-purple-500">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Transactions</p>
                <p className="text-2xl font-bold text-purple-600">{transactionCount}</p>
              </div>
              <div className="p-3 bg-purple-100 rounded-full">
                <svg className="w-6 h-6 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                </svg>
              </div>
            </div>
          </div>
        </div>

        {/* Charts Row 1 */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Daily Transaction Frequency */}
          <div className="bg-white rounded-xl shadow-lg p-6">
            <h3 className="text-lg font-semibold text-gray-800 mb-4">Daily Transaction Frequency</h3>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={dailyFrequencyChart}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="date" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Bar dataKey="transactions" fill="#0078D4" name="Transactions" />
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* Spending by Category */}
          <div className="bg-white rounded-xl shadow-lg p-6">
            <h3 className="text-lg font-semibold text-gray-800 mb-4">Spending by Category</h3>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={spendingChartData}
                  cx="50%"
                  cy="50%"
                  outerRadius={100}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {spendingChartData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip formatter={(value) => [formatCurrency(value), 'Amount']} />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Overall Spending Trend - Full Width */}
        <div className="bg-white rounded-xl shadow-lg p-6">
          <h3 className="text-lg font-semibold text-gray-800 mb-4">Overall Spending Trend</h3>
          <ResponsiveContainer width="100%" height={400}>
            <LineChart data={spendingTrendChart}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis
                dataKey="date"
                angle={-45}
                textAnchor="end"
                height={100}
                interval="preserveStartEnd"
                tick={{ fontSize: 10 }}
              />
              <YAxis tick={{ fontSize: 12 }} />
              <Tooltip
                formatter={(value) => [formatCurrency(value), 'Amount']}
                labelFormatter={(date) => `Date: ${date}`}
              />
              <Legend />
              <Line
                type="monotone"
                dataKey="amount"
                stroke="#0078D4"
                strokeWidth={3}
                dot={{ fill: '#0078D4', strokeWidth: 2, r: 3 }}
                activeDot={{ r: 5, stroke: '#0078D4', strokeWidth: 2 }}
                name="Daily Spending"
              />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* Charts Row 2 */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

          {/* Average Transaction Amounts */}
          <div className="bg-white rounded-xl shadow-lg p-6">
            <h3 className="text-lg font-semibold text-gray-800 mb-4">Average Transaction Amounts by Type</h3>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={avgAmountChart}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis
                  dataKey="type"
                  angle={-45}
                  textAnchor="end"
                  height={60}
                  tick={{ fontSize: 9 }}
                  interval={0}
                />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip formatter={(value) => [formatCurrency(value), 'Average Amount']} />
                <Legend />
                <Bar dataKey="average" fill="#10B981" name="Average Amount" />
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* Transaction Frequency by Category */}
          <div className="bg-white rounded-xl shadow-lg p-6">
            <h3 className="text-lg font-semibold text-gray-800 mb-4">Transaction Frequency by Category</h3>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={frequencyChartData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="category" angle={-45} textAnchor="end" height={80} />
                <YAxis />
                <Tooltip />
                <Legend />
                <Bar dataKey="transactions" fill="#F59E0B" name="Transaction Count" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Charts Row 3 */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Income vs Expenses Trend */}
          <div className="bg-white rounded-xl shadow-lg p-6">
            <h3 className="text-lg font-semibold text-gray-800 mb-4">Income vs Expenses Trend</h3>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={incomeExpenseTrendChart}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis
                  dataKey="date"
                  angle={-45}
                  textAnchor="end"
                  height={80}
                  interval="preserveStartEnd"
                  tick={{ fontSize: 10 }}
                />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip
                  formatter={(value) => [formatCurrency(value), 'Amount']}
                  labelFormatter={(date) => `Date: ${date}`}
                />
                <Legend />
                <Line
                  type="monotone"
                  dataKey="income"
                  stroke="#10B981"
                  strokeWidth={3}
                  dot={{ fill: '#10B981', strokeWidth: 2, r: 3 }}
                  activeDot={{ r: 5, stroke: '#10B981', strokeWidth: 2 }}
                  name="Income"
                />
                <Line
                  type="monotone"
                  dataKey="expenses"
                  stroke="#EF4444"
                  strokeWidth={3}
                  dot={{ fill: '#EF4444', strokeWidth: 2, r: 3 }}
                  activeDot={{ r: 5, stroke: '#EF4444', strokeWidth: 2 }}
                  name="Expenses"
                />
              </LineChart>
            </ResponsiveContainer>
          </div>

          {/* Largest Individual Transactions */}
          <div className="bg-white rounded-xl shadow-lg p-6">
            <h3 className="text-lg font-semibold text-gray-800 mb-4">Largest Transactions</h3>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={largestTransactions}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis
                  dataKey="description"
                  angle={-45}
                  textAnchor="end"
                  height={80}
                  tick={{ fontSize: 9 }}
                  interval={0}
                />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip formatter={(value) => [formatCurrency(value), 'Amount']} />
                <Legend />
                <Bar dataKey="amount" fill="#EF4444" name="Transaction Amount" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Recent Transactions */}
        <div className="bg-white rounded-xl shadow-lg p-6">
          <h3 className="text-lg font-semibold text-gray-800 mb-4">Recent Transactions</h3>
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Date</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Description</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Amount</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Type</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {data.slice(-5).reverse().map((tx, index) => (
                  <tr key={index} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {tx.transaction_date || 'N/A'}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {tx.description || tx.beneficiary || 'N/A'}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm">
                      {tx.amount_spent ? (
                        <span className="text-red-600">-{formatCurrency(tx.amount_spent)}</span>
                      ) : tx.amount_received ? (
                        <span className="text-green-600">+{formatCurrency(tx.amount_received)}</span>
                      ) : (
                        'N/A'
                      )}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {tx.transaction_type || 'N/A'}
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
