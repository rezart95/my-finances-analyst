import React from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { formatCurrency } from '../utils/dataProcessing';

const SpecializedAnalysis = ({ pandemicPurchasesData, highFrequencyConsumptionData }) => {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      {/* Pandemic-Related Purchases */}
      <div className="bg-white rounded-xl shadow-lg p-6">
        <h3 className="text-lg font-semibold text-gray-800 mb-4">
          🏥 Pandemic Purchases: Work-from-Home & Health
        </h3>
        <p className="text-sm text-gray-600 mb-4">
          Medical expenses, furniture for home comfort, and online shopping for WFH setup
        </p>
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
        <p className="text-sm text-gray-600 mb-4">
          Fast food, restaurants, drinks, and groceries - lockdown vs recovery patterns
        </p>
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
  );
};

export default SpecializedAnalysis;
