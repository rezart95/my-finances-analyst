import React from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { formatCurrency } from '../utils/dataProcessing';

const CategoryAnalysis = ({ categoryPriceChanges }) => {
  return (
    <div className="bg-white rounded-xl shadow-lg p-6">
      <h3 className="text-lg font-semibold text-gray-800 mb-4">
        📈 Category Price Inflation: Recovery Impact
      </h3>
      <p className="text-sm text-gray-600 mb-4">
        Average transaction price changes by category (2020→2021)
      </p>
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
          <Bar dataKey="avg2020" fill="#6366F1" name="2020 Avg" />
          <Bar dataKey="avg2021" fill="#8B5CF6" name="2021 Avg" />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
};

export default CategoryAnalysis;
