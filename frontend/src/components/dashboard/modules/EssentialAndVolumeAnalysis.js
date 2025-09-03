import React from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, Cell } from 'recharts';
import { formatCurrency } from '../utils/dataProcessing';

const EssentialAndVolumeAnalysis = ({ essentialCategoriesData, volumeChangeData }) => {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      {/* Essential Categories Impact */}
      <div className="bg-white rounded-xl shadow-lg p-6">
        <h3 className="text-lg font-semibold text-gray-800 mb-4">
          🛒 Essential Categories: Price Impact 2020→2021
        </h3>
        <p className="text-sm text-gray-600 mb-4">
          How essential daily spending categories were affected by post-pandemic recovery
        </p>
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
              fill="#A855F7"
              name="Price Change %"
            >
              {essentialCategoriesData.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={entry.change2020to2021 > 0 ? "#A855F7" : "#FB923C"} />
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
        <p className="text-sm text-gray-600 mb-4">
          How transaction volumes changed as adaptation to price increases and recovery
        </p>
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
  );
};

export default EssentialAndVolumeAnalysis;
