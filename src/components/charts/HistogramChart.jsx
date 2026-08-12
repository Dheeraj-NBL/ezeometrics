import React from 'react';
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, Cell
} from 'recharts';

const BUCKET_LABELS = [
  { key: 'h_10',   label: '≤10ms' },
  { key: 'h_25',   label: '≤25ms' },
  { key: 'h_50',   label: '≤50ms' },
  { key: 'h_100',  label: '≤100ms' },
  { key: 'h_200',  label: '≤200ms' },
  { key: 'h_500',  label: '≤500ms' },
  { key: 'h_1000', label: '≤1s' },
  { key: 'h_2000', label: '≤2s' },
  { key: 'h_5000', label: '≤5s' },
  { key: 'h_inf',  label: '>5s' },
];

const COLORS = ['#10b981','#22d3ee','#3b82f6','#6366f1','#8b5cf6','#f59e0b','#f97316','#ef4444','#dc2626','#991b1b'];

export function HistogramChart({ datapoint }) {
  if (!datapoint) return (
    <div
      className="rounded-xl border p-5 flex items-center justify-center h-48 text-sm"
      style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)', color: 'var(--text-muted)' }}
    >
      No histogram data
    </div>
  );

  const chartData = BUCKET_LABELS.map((b, i) => ({
    label: b.label,
    count: datapoint[b.key] ?? 0,
    color: COLORS[i],
  }));

  return (
    <div
      className="rounded-xl border p-5"
      style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)' }}
    >
      <h3 className="text-sm font-semibold mb-4" style={{ color: 'var(--text-primary)' }}>
        Duration Histogram
      </h3>
      <ResponsiveContainer width="100%" height={200}>
        <BarChart data={chartData} margin={{ top: 5, right: 5, left: 0, bottom: 5 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="var(--border-subtle)" vertical={false} />
          <XAxis dataKey="label" stroke="var(--text-muted)" tick={{ fontSize: 10 }} />
          <YAxis stroke="var(--text-muted)" tick={{ fontSize: 10 }} width={40} />
          <Tooltip
            contentStyle={{ backgroundColor: 'var(--bg-elevated)', border: '1px solid var(--border)', borderRadius: 8 }}
            labelStyle={{ color: 'var(--text-secondary)' }}
            itemStyle={{ color: 'var(--text-primary)' }}
          />
          <Bar dataKey="count" radius={[4, 4, 0, 0]}>
            {chartData.map((entry, i) => (
              <Cell key={i} fill={entry.color} fillOpacity={0.85} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
