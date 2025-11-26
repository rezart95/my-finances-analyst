import React from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { formatCurrency, getTopFrequencyMerchants } from '../utils/dataProcessing';

const MerchantAnalysis = ({ shopAnalysis }) => {
  const topFrequencyMerchants = getTopFrequencyMerchants();

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      {/* Top 5 Merchants by Frequency */}
      <div className="bg-white rounded-xl shadow-lg p-6">
        <h3 className="text-lg font-semibold text-gray-800 mb-4">
          🛒 Top 5 Merchants: Transaction Frequency
        </h3>
        <p className="text-sm text-gray-600 mb-4">
          Most frequently used merchants in your transaction data
        </p>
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
              fill="#06B6D4"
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
        <p className="text-sm text-gray-600 mb-4">
          Top grocery stores and their spending patterns during pandemic recovery
        </p>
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
            <Bar dataKey="spending2020" fill="#0078D4" name="2020 Spending" />
            <Bar dataKey="spending2021" fill="#8B5CF6" name="2021 Spending" />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

export default MerchantAnalysis;
