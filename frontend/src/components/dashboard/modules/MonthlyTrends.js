import React from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import ChartSection from '../ChartSection';
import { C, TICK, NUM_TICK, ChartTooltip, compact, LINE_CURSOR } from '../chartKit';

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const shortMonth = (m) => {
  const [mm, yyyy] = String(m).split('/');
  return `${MONTHS[Number(mm) - 1]} ${String(yyyy).slice(2)}`;
};
const longMonth = (m) => {
  const [mm, yyyy] = String(m).split('/');
  return `${MONTHS[Number(mm) - 1]} ${yyyy}`;
};

const MonthlyTrends = ({ monthlyTrendData }) => (
  <ChartSection
    id="monthly"
    title="Monthly spending, lockdown to recovery"
    description="Everything spent each month across 2020 and 2021, salary excluded."
  >
    <ResponsiveContainer width="100%" height={280}>
      <LineChart data={monthlyTrendData} margin={{ top: 8, right: 12, bottom: 0, left: -8 }}>
        <CartesianGrid vertical={false} stroke={C.grid} />
        <XAxis
          dataKey="month"
          tick={TICK}
          tickFormatter={shortMonth}
          interval="preserveStartEnd"
          minTickGap={18}
          axisLine={{ stroke: C.axis }}
          tickLine={false}
        />
        <YAxis tick={NUM_TICK} tickFormatter={compact} axisLine={false} tickLine={false} width={48} />
        <Tooltip
          cursor={LINE_CURSOR}
          content={(p) => <ChartTooltip {...p} label={p.label ? longMonth(p.label) : ''} />}
        />
        <Line
          type="monotone"
          dataKey="amount"
          name="Spent"
          stroke={C.single}
          strokeWidth={2}
          dot={false}
          activeDot={{ r: 5, fill: C.single, stroke: '#fff', strokeWidth: 2 }}
          connectNulls={false}
          isAnimationActive={false}
        />
      </LineChart>
    </ResponsiveContainer>
  </ChartSection>
);

export default MonthlyTrends;
