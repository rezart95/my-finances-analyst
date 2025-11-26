import React from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { formatCurrency } from '../utils/dataProcessing';

const MonthlyTrends = ({ monthlyTrendData }) => {
  return (
    <div className="bg-white rounded-xl shadow-lg p-6">
      <h3 className="text-lg font-semibold text-gray-800 mb-4">
        📅 Monthly Spending: Pandemic vs Recovery
      </h3>
      <p className="text-sm text-gray-600 mb-4">
        How spending patterns evolved from lockdown restrictions to post-pandemic recovery
      </p>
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
            formatter={(value, name) => [formatCurrency(value), 'Monthly Spending']}
            labelFormatter={(label) => `Month: ${label}`}
          />
          <Legend />
          <Line
            type="monotone"
            dataKey="amount"
            stroke="#0078D4"
            strokeWidth={3}
            dot={{ fill: "#0078D4", stroke: "#0078D4", strokeWidth: 2, r: 4 }}
            name="Monthly Spending Trend"
            connectNulls={false}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
};

export default MonthlyTrends;
