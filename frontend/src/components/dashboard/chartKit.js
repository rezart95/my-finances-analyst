import React from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  ReferenceLine,
  Cell,
  LabelList,
} from 'recharts';

/**
 * Chart vocabulary for the Cobalt Scan dashboard.
 * Palette validated with the dataviz validator against the white chart plate:
 * the year pair is one cobalt hue, light (2020) to deep (2021); polarity uses
 * deep cobalt for increases and pale cobalt for decreases, with the signed
 * value printed at each bar end so direction never rests on colour.
 */
export const C = {
  y2020: '#7F9BE6',
  y2021: '#2A4BB0',
  single: '#2A4BB0',
  up: '#2A4BB0',
  down: '#7F9BE6',
  grid: '#E3E9F7',
  axis: '#CCD6EC',
  tick: '#3D5A9A',
  ink: '#0F1E4A',
};

export const YEAR_SERIES = (key2020, key2021, n2020 = '2020', n2021 = '2021') => [
  { key: key2020, name: n2020, color: C.y2020 },
  { key: key2021, name: n2021, color: C.y2021 },
];

export const TICK = { fontSize: 11, fill: C.tick, fontFamily: '"Schibsted Grotesk", ui-sans-serif, sans-serif' };
export const NUM_TICK = { ...TICK, fontFamily: '"JetBrains Mono", ui-monospace, monospace', fontSize: 10 };

/** Thousands-separated figure with two decimals. */
export function money(v) {
  const n = Number(v) || 0;
  return n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

/** Compact axis figure: 12.5k */
export function compact(v) {
  const n = Number(v) || 0;
  if (Math.abs(n) >= 1000) return `${(n / 1000).toFixed(Math.abs(n) >= 10000 ? 0 : 1)}k`;
  return `${Math.round(n)}`;
}

export function ChartTooltip({ active, payload, label, format = money, unit = '', colorFor }) {
  if (!active || !payload || !payload.length) return null;
  return (
    <div className="border border-ink-800 bg-white px-3 py-2">
      <p className="text-xs font-semibold text-ink-800">{label}</p>
      <ul className="mt-1 space-y-0.5">
        {payload.map((p) => (
          <li key={p.dataKey} className="flex items-center gap-2 text-xs text-ink-600">
            <span aria-hidden className="h-2 w-2 flex-none" style={{ background: colorFor ? colorFor(p.payload) : p.color || p.fill }} />
            <span>{p.name}</span>
            <span className="ml-auto pl-4 font-figure text-[11px] text-ink-900">
              {format(p.value)}
              {unit}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function Legend({ series }) {
  return (
    <ul className="flex flex-wrap gap-x-5 gap-y-1 text-xs text-ink-600">
      {series.map((s) => (
        <li key={s.key} className="flex items-center gap-2">
          <span aria-hidden className="h-2.5 w-2.5" style={{ background: s.color }} />
          {s.name}
        </li>
      ))}
    </ul>
  );
}

const CURSOR = { fill: 'rgba(42,75,176,0.07)' };

/**
 * Horizontal grouped bars: category labels stay readable on a phone.
 * `colorFor(row)` switches a single series to per-row colour (polarity).
 */
export function HBars({
  data,
  categoryKey = 'category',
  series,
  format = money,
  unit = '',
  labelWidth = 118,
  colorFor,
  zeroLine = false,
  valueLabels = false,
}) {
  const barSize = series.length > 1 ? 9 : 14;
  const rowH = series.length * barSize + (series.length - 1) * 2 + 16;
  const height = data.length * rowH + 34;
  return (
    <ResponsiveContainer width="100%" height={height}>
      <BarChart data={data} layout="vertical" margin={{ top: 4, right: valueLabels ? 52 : 28, bottom: 4, left: 0 }} barGap={2} barCategoryGap={8}>
        <CartesianGrid horizontal={false} stroke={C.grid} />
        <XAxis
          type="number"
          tick={NUM_TICK}
          tickFormatter={unit === '%' ? (v) => `${v}%` : compact}
          axisLine={{ stroke: C.axis }}
          tickLine={false}
        />
        <YAxis
          type="category"
          dataKey={categoryKey}
          width={labelWidth}
          tick={TICK}
          axisLine={{ stroke: C.axis }}
          tickLine={false}
          interval={0}
        />
        <Tooltip cursor={CURSOR} content={<ChartTooltip format={format} unit={unit} colorFor={colorFor} />} />
        {zeroLine && <ReferenceLine x={0} stroke={C.ink} strokeWidth={1} />}
        {series.map((s) => (
          <Bar key={s.key} dataKey={s.key} name={s.name} fill={s.color} barSize={barSize} isAnimationActive={false}>
            {colorFor && data.map((row, i) => <Cell key={i} fill={colorFor(row)} />)}
            {valueLabels && (
              <LabelList
                dataKey={s.key}
                position="right"
                formatter={(v) => `${format(v)}${unit}`}
                style={{ fontFamily: '"JetBrains Mono", ui-monospace, monospace', fontSize: 10, fill: C.ink }}
              />
            )}
          </Bar>
        ))}
      </BarChart>
    </ResponsiveContainer>
  );
}

export const LINE_CURSOR = { stroke: C.ink, strokeWidth: 1, strokeDasharray: '3 3' };
