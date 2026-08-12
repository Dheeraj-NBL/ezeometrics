import React from 'react';
import { HardDrive, Cpu, Layers, Radio } from 'lucide-react';

/**
 * MemoryOverviewCard Component
 * Displays V8 Heap Used, Heap Total, RSS Memory, and Active Async Handles directly from live API
 */
export function MemoryOverviewCard({ metrics = [], activeResources = [] }) {
  const getBytes = (nameKey) => {
    const obj = metrics.find((m) => m.name && (m.name.includes(nameKey) || m.name.endsWith(nameKey)));
    return obj?.values?.[0]?.value ? (obj.values[0].value / (1024 * 1024)) : 0;
  };

  const activeResTotalMetric = metrics.find(m => m.name && m.name.includes('active_resources_total'))?.values?.[0]?.value;

  const heapUsed = getBytes('heap_size_used_bytes');
  const heapTotal = getBytes('heap_size_total_bytes');
  const rss = getBytes('resident_memory_bytes');
  const activeCount = activeResTotalMetric ?? (Array.isArray(activeResources) ? activeResources.length : 0);

  const heapUsedPct = heapTotal > 0 ? Math.min(((heapUsed / heapTotal) * 100), 100).toFixed(1) : '0';

  const STATS = [
    {
      label: 'Heap Used',
      value: `${heapUsed.toFixed(1)} MB`,
      sub: `${heapUsedPct}% of Total`,
      color: '#3b82f6',
      icon: Cpu,
    },
    {
      label: 'Heap Total',
      value: `${heapTotal.toFixed(1)} MB`,
      sub: 'Allocated V8 Heap',
      color: 'var(--text-secondary)',
      icon: HardDrive,
    },
    {
      label: 'RSS Memory',
      value: `${rss.toFixed(1)} MB`,
      sub: 'Resident Set Size',
      color: '#8b5cf6',
      icon: Layers,
    },
    {
      label: 'Active Handles',
      value: activeCount,
      sub: 'Async Libuv Resources',
      color: '#10b981',
      icon: Radio,
    },
  ];

  return (
    <div
      className="p-5 rounded-2xl border transition-all shadow-sm"
      style={{
        backgroundColor: 'var(--bg-surface)',
        borderColor: 'var(--border-subtle)',
      }}
    >
      <div className="flex items-center justify-between mb-4">
        <div>
          <h4 className="text-xs font-bold uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>
            PROCESS MEMORY & RESOURCES
          </h4>
          <p className="text-[11px]" style={{ color: 'var(--text-secondary)' }}>
            V8 Heap allocation & process resident set breakdown
          </p>
        </div>
        <span
          className="px-2.5 py-0.5 text-[11px] font-semibold rounded-full border"
          style={{
            backgroundColor: 'var(--accent-light)',
            color: 'var(--accent)',
            borderColor: 'var(--border)',
          }}
        >
          Heap Usage: {heapUsedPct}%
        </span>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {STATS.map((stat, idx) => {
          const Icon = stat.icon;
          return (
            <div
              key={idx}
              className="p-3.5 rounded-xl border flex flex-col justify-between transition-colors"
              style={{
                backgroundColor: 'var(--bg-elevated)',
                borderColor: 'var(--border-subtle)',
              }}
            >
              <div className="flex items-center justify-between mb-1">
                <span className="text-[11px] font-medium" style={{ color: 'var(--text-muted)' }}>
                  {stat.label}
                </span>
                <Icon size={15} style={{ color: stat.color }} />
              </div>
              <div>
                <div className="text-lg font-bold tracking-tight" style={{ color: stat.color }}>
                  {stat.value}
                </div>
                <div className="text-[10px] mt-0.5" style={{ color: 'var(--text-muted)' }}>
                  {stat.sub}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
