import React from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, Line } from 'recharts';
import { formatCurrency } from '../utils/dataProcessing';

const FinancialAnalysis = ({ salaryVsRentAnalysis }) => {
  const chartData = [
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
  ];

  return (
    <div className="grid grid-cols-1 gap-6">
      {/* Salary vs Rent Comparison */}
      <div className="bg-white rounded-xl shadow-lg p-6">
        <h3 className="text-lg font-semibold text-gray-800 mb-4">
          💰 Salary vs Rent: Financial Health Indicator
        </h3>
        <p className="text-sm text-gray-600 mb-4">
          How rent burden changed relative to income during pandemic recovery
        </p>
        <ResponsiveContainer width="100%" height={350}>
          <BarChart data={chartData}>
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
            <Bar yAxisId="amount" dataKey="salary" fill="#06B6D4" name="Salary" />
            <Bar yAxisId="amount" dataKey="rent" fill="#F59E0B" name="Rent" />
            <Line
              yAxisId="percentage"
              type="monotone"
              dataKey="rentPercentage"
              stroke="#EC4899"
              strokeWidth={3}
              name="Rent % of Salary"
              dot={{ fill: '#EC4899', strokeWidth: 2, r: 6 }}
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
  );
};

export default FinancialAnalysis;
