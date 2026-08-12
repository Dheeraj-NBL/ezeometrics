import React from 'react';
import {
  AreaChart, Area, BarChart, Bar, XAxis, YAxis, Tooltip, Legend,
  ResponsiveContainer, CartesianGrid, Cell
} from 'recharts';
import { Activity, HardDrive, Trash2, Layers, Cpu } from 'lucide-react';

/**
 * Enterprise Palette - Monochromatic Gradient Accent Scheme
 */
const ENTERPRISE_PALETTE = {
  cyan: { stroke: '#38bdf8', glow: 'rgba(56, 189, 248, 0.12)' },
  indigo: { stroke: '#818cf8', glow: 'rgba(129, 140, 248, 0.12)' },
  emerald: { stroke: '#34d399', glow: 'rgba(52, 211, 153, 0.12)' },
  violet: { stroke: '#c084fc', glow: 'rgba(192, 132, 252, 0.12)' },
  amber: { stroke: '#fbbf24', glow: 'rgba(251, 191, 36, 0.12)' },
  rose: { stroke: '#f43f5e', glow: 'rgba(244, 63, 94, 0.12)' },
};

// Gradient bar definitions mapping
const GRADIENT_BAR_IDS = [
  'barGradCyan', 'barGradIndigo', 'barGradEmerald',
  'barGradViolet', 'barGradAmber', 'barGradRose'
];

/**
 * Executive Observability Tooltip Component
 */
const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div
      className="rounded-xl text-xs border shadow-2xl backdrop-blur-2xl transition-all font-sans pointer-events-none overflow-hidden"
      style={{
        backgroundColor: 'rgba(10, 15, 29, 0.96)',
        borderColor: 'rgba(255, 255, 255, 0.14)',
        boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.75), 0 0 15px rgba(56, 189, 248, 0.1)',
        minWidth: '200px',
      }}
    >
      {/* Top Accent Gradient Line */}
      <div className="h-0.5 w-full bg-gradient-to-r from-sky-400 via-indigo-500 to-purple-500" />

      <div className="p-3">
        <div className="flex items-center justify-between gap-2 mb-2.5 pb-2 border-b border-white/10">
          <span className="font-mono text-[10px] uppercase tracking-wider text-slate-400 font-semibold">Item Name</span>
          <span className="font-mono text-[11px] font-bold text-sky-400 bg-sky-500/10 px-2 py-0.5 rounded border border-sky-500/20">
            {label}
          </span>
        </div>

        <div className="space-y-2 font-mono">
          {payload.map((p, idx) => (
            <div key={idx} className="flex items-center justify-between text-[11px] gap-4">
              <div className="flex items-center gap-2 overflow-hidden">
                <span
                  className="w-2 h-2 rounded-full shrink-0 shadow-sm"
                  style={{ backgroundColor: p.color || p.fill, boxShadow: `0 0 6px ${p.color || p.fill}` }}
                />
                <span className="text-slate-300 font-sans truncate">{p.name}:</span>
              </div>
              <span className="font-bold text-white shrink-0">
                {typeof p.value === 'number'
                  ? Number.isInteger(p.value)
                    ? p.value
                    : p.value < 1 && p.value > 0
                      ? p.value.toFixed(4)
                      : p.value.toFixed(2)
                  : p.value}
                <span className="text-[10px] text-slate-400 font-normal ml-0.5">{p.unit || ''}</span>
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export function PrometheusChartsGrid({ metrics = [], history = [] }) {
  // ─── 1. Extract V8 Heap Space breakdown ────────────────────────────────────
  const heapSpaceMetric = metrics.find(
    (m) => m.name && m.name.includes('heap_space_size_used_bytes')
  );

  const SPACE_LABEL_MAP = {
    old: 'Old Space',
    new: 'New Space',
    code: 'Code Space',
    large_object: 'Large Object',
    trusted: 'Trusted Space',
    read_only: 'Read Only'
  };

  const heapSpacesData = (heapSpaceMetric?.values || [])
    .map((v) => {
      const rawSpace = v.labels?.space || 'unknown';
      const sizeMb = v.value ? v.value / (1024 * 1024) : 0;
      return {
        rawSpace,
        space: SPACE_LABEL_MAP[rawSpace] || rawSpace,
        sizeMb: Number(sizeMb.toFixed(2))
      };
    })
    .filter((d) => d.sizeMb > 0);

  const totalHeapMb = heapSpacesData.reduce((acc, curr) => acc + curr.sizeMb, 0);

  // ─── 2. Extract GC Pause Durations (Aggregated per GC Kind) ───────────────
  const gcMetric = metrics.find(
    (m) => m.name && m.name.includes('gc_duration_seconds')
  );

  const gcKindsMap = {};
  if (gcMetric?.values) {
    gcMetric.values.forEach((v) => {
      const kind = v.labels?.kind;
      if (!kind) return;
      
      const kindKey = kind.toLowerCase();
      if (!gcKindsMap[kindKey]) {
        gcKindsMap[kindKey] = { kind: kindKey.toUpperCase(), sumSec: 0, count: 0, maxSec: 0 };
      }

      // Check if value item is _sum metric
      if (v.metricName?.endsWith('_sum')) {
        gcKindsMap[kindKey].sumSec = v.value || 0;
      } else if (v.metricName?.endsWith('_count')) {
        gcKindsMap[kindKey].count = v.value || 0;
      } else if (typeof v.value === 'number' && v.value > gcKindsMap[kindKey].maxSec && v.value < 100) {
        gcKindsMap[kindKey].maxSec = v.value;
      }
    });
  }

  const GC_LABELS_MAP = {
    'MINOR': 'Minor GC (Scavenge)',
    'MAJOR': 'Major GC (Mark-Sweep)',
    'INCREMENTAL': 'Incremental GC',
    'WEAKCB': 'Weak Callback GC'
  };

  const gcData = Object.values(gcKindsMap).map((item) => {
    const totalMs = (item.sumSec || item.maxSec || 0) * 1000;
    const count = item.count || 1;
    const avgMs = count > 0 ? totalMs / count : totalMs;
    return {
      rawKind: item.kind,
      kind: GC_LABELS_MAP[item.kind] || `${item.kind} GC`,
      durationMs: Number(totalMs.toFixed(2)),
      avgMs: Number(avgMs.toFixed(2)),
      count: count,
    };
  });

  const maxGcMs = gcData.reduce((max, d) => Math.max(max, d.durationMs), 0);

  // ─── 3. Extract Active Handles & Async Resources ───────────────────────────
  const activeResourcesMetric = metrics.find(m => m.name && m.name === 'jalpaan_nodejs_active_resources');
  const activeHandlesMetric = metrics.find(m => m.name && (m.name.includes('active_resources') || m.name.includes('active_handles')));

  const rawHandlesList = (activeResourcesMetric || activeHandlesMetric)?.values || [];

  const handlesData = rawHandlesList
    .filter((v) => v.labels?.type)
    .map((v) => ({
      type: v.labels.type,
      count: v.value || 0,
    }));

  const totalHandles = handlesData.reduce((acc, h) => acc + h.count, 0);

  // Latest Event Loop Lag Snapshot Values
  const latestLag = history[history.length - 1] || { p50: 0, p90: 0, p99: 0 };

  return (
    <div className="space-y-6 font-sans">
      
      {/* SVG Defs for Custom Linear Bar & Area Gradients */}
      <svg style={{ height: 0, width: 0, position: 'absolute' }}>
        <defs>
          <linearGradient id="barGradCyan" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#38bdf8" stopOpacity={0.9} />
            <stop offset="100%" stopColor="#0284c7" stopOpacity={0.6} />
          </linearGradient>
          <linearGradient id="barGradIndigo" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#818cf8" stopOpacity={0.9} />
            <stop offset="100%" stopColor="#4f46e5" stopOpacity={0.6} />
          </linearGradient>
          <linearGradient id="barGradEmerald" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#34d399" stopOpacity={0.9} />
            <stop offset="100%" stopColor="#059669" stopOpacity={0.6} />
          </linearGradient>
          <linearGradient id="barGradViolet" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#c084fc" stopOpacity={0.9} />
            <stop offset="100%" stopColor="#7e22ce" stopOpacity={0.6} />
          </linearGradient>
          <linearGradient id="barGradAmber" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#fbbf24" stopOpacity={0.9} />
            <stop offset="100%" stopColor="#d97706" stopOpacity={0.6} />
          </linearGradient>
          <linearGradient id="barGradRose" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#f43f5e" stopOpacity={0.9} />
            <stop offset="100%" stopColor="#be123c" stopOpacity={0.6} />
          </linearGradient>
          <linearGradient id="areaGradP50" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#34d399" stopOpacity={0.35} />
            <stop offset="100%" stopColor="#34d399" stopOpacity={0.0} />
          </linearGradient>
          <linearGradient id="areaGradP90" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#38bdf8" stopOpacity={0.35} />
            <stop offset="100%" stopColor="#38bdf8" stopOpacity={0.0} />
          </linearGradient>
          <linearGradient id="areaGradP99" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#818cf8" stopOpacity={0.35} />
            <stop offset="100%" stopColor="#818cf8" stopOpacity={0.0} />
          </linearGradient>
        </defs>
      </svg>

      {/* ─── Row 1: Event Loop Latency Timeline & V8 Heap Spaces ────────────── */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Card 1: Event Loop Latency Timeline */}
        <div
          className="p-6 rounded-2xl border transition-all duration-300 shadow-sm flex flex-col justify-between relative overflow-hidden backdrop-blur-xl group"
          style={{
            backgroundColor: 'var(--bg-surface)',
            borderColor: 'var(--border-subtle)',
          }}
        >
          <div className="absolute top-0 left-0 right-0 h-[1px] bg-gradient-to-r from-transparent via-emerald-500/30 to-transparent" />

          <div>
            <div className="flex items-center justify-between mb-5 flex-wrap gap-3">
              <div className="flex items-center gap-3">
                <div
                  className="p-2.5 rounded-xl flex items-center justify-center border border-emerald-500/20"
                  style={{ backgroundColor: ENTERPRISE_PALETTE.emerald.glow, color: ENTERPRISE_PALETTE.emerald.stroke }}
                >
                  <Activity size={18} />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="text-xs font-bold uppercase tracking-widest" style={{ color: 'var(--text-primary)' }}>
                      Event Loop Delay Timeline
                    </h3>
                    <span className="relative flex h-2 w-2">
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                      <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
                    </span>
                  </div>
                  <p className="text-[11px] mt-0.5" style={{ color: 'var(--text-muted)' }}>
                    Continuous p50, p90 & p99 Event Loop latency percentiles
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2 font-mono text-[11px]">
                <div className="px-2.5 py-1 rounded-lg bg-emerald-500/10 text-emerald-400 font-semibold border border-emerald-500/20">
                  <span className="text-[10px] text-slate-400 font-sans mr-1">p50</span>{latestLag.p50}ms
                </div>
                <div className="px-2.5 py-1 rounded-lg bg-sky-500/10 text-sky-400 font-semibold border border-sky-500/20">
                  <span className="text-[10px] text-slate-400 font-sans mr-1">p90</span>{latestLag.p90}ms
                </div>
                <div className="px-2.5 py-1 rounded-lg bg-indigo-500/10 text-indigo-400 font-semibold border border-indigo-500/20">
                  <span className="text-[10px] text-slate-400 font-sans mr-1">p99</span>{latestLag.p99}ms
                </div>
              </div>
            </div>

            {history.length === 0 ? (
              <div className="h-60 flex items-center justify-center text-xs font-mono" style={{ color: 'var(--text-muted)' }}>
                Polling real-time snapshot metrics...
              </div>
            ) : (
              <ResponsiveContainer width="100%" height={230}>
                <AreaChart data={history} margin={{ top: 10, right: 10, left: -15, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--border-subtle)" strokeOpacity={0.12} vertical={false} />
                  <XAxis dataKey="time" stroke="var(--text-muted)" tick={{ fontSize: 10, fontFamily: 'monospace' }} minTickGap={35} interval="preserveStartEnd" />
                  <YAxis
                    stroke="var(--text-muted)"
                    tick={{ fontSize: 10, fontFamily: 'monospace' }}
                    tickFormatter={(v) => `${v.toFixed(0)} ms`}
                    width={50}
                  />
                  <Tooltip content={<CustomTooltip />} cursor={{ stroke: 'rgba(52, 211, 153, 0.25)', strokeWidth: 1, strokeDasharray: '4 4' }} />
                  <Legend wrapperStyle={{ fontSize: 11, paddingTop: 10, fontWeight: 500 }} />
                  <Area
                    type="monotone"
                    dataKey="p50"
                    name="p50 Median"
                    stroke={ENTERPRISE_PALETTE.emerald.stroke}
                    fill="url(#areaGradP50)"
                    strokeWidth={2}
                    unit="ms"
                    activeDot={{ r: 4, strokeWidth: 2, fill: ENTERPRISE_PALETTE.emerald.stroke }}
                  />
                  <Area
                    type="monotone"
                    dataKey="p90"
                    name="p90 High"
                    stroke={ENTERPRISE_PALETTE.cyan.stroke}
                    fill="url(#areaGradP90)"
                    strokeWidth={2}
                    unit="ms"
                    activeDot={{ r: 4, strokeWidth: 2, fill: ENTERPRISE_PALETTE.cyan.stroke }}
                  />
                  <Area
                    type="monotone"
                    dataKey="p99"
                    name="p99 Peak Delay"
                    stroke={ENTERPRISE_PALETTE.indigo.stroke}
                    fill="url(#areaGradP99)"
                    strokeWidth={2}
                    unit="ms"
                    activeDot={{ r: 5, strokeWidth: 2, fill: ENTERPRISE_PALETTE.indigo.stroke }}
                  />
                </AreaChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        {/* Card 2: V8 Heap Space Memory Distribution */}
        <div
          className="p-6 rounded-2xl border transition-all duration-300 shadow-sm flex flex-col justify-between relative overflow-hidden backdrop-blur-xl group"
          style={{
            backgroundColor: 'var(--bg-surface)',
            borderColor: 'var(--border-subtle)',
          }}
        >
          <div className="absolute top-0 left-0 right-0 h-[1px] bg-gradient-to-r from-transparent via-sky-500/30 to-transparent" />

          <div>
            <div className="flex items-center justify-between mb-5 flex-wrap gap-3">
              <div className="flex items-center gap-3">
                <div
                  className="p-2.5 rounded-xl flex items-center justify-center border border-sky-500/20"
                  style={{ backgroundColor: ENTERPRISE_PALETTE.cyan.glow, color: ENTERPRISE_PALETTE.cyan.stroke }}
                >
                  <HardDrive size={18} />
                </div>
                <div>
                  <h3 className="text-xs font-bold uppercase tracking-widest" style={{ color: 'var(--text-primary)' }}>
                    V8 Heap Spaces Allocation
                  </h3>
                  <p className="text-[11px] mt-0.5" style={{ color: 'var(--text-muted)' }}>
                    Allocated memory breakdown across active spaces
                  </p>
                </div>
              </div>

              <div className="px-3 py-1 rounded-lg bg-sky-500/10 text-sky-400 font-mono text-xs font-bold border border-sky-500/20 flex items-center gap-1.5">
                <Cpu size={13} />
                <span>Total: {totalHeapMb.toFixed(1)} MB</span>
              </div>
            </div>

            {heapSpacesData.length === 0 ? (
              <div className="h-60 flex items-center justify-center text-xs font-mono" style={{ color: 'var(--text-muted)' }}>
                No heap space metrics detected
              </div>
            ) : (
              <ResponsiveContainer width="100%" height={230}>
                <BarChart data={heapSpacesData} margin={{ top: 10, right: 10, left: -15, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--border-subtle)" strokeOpacity={0.12} vertical={false} />
                  <XAxis dataKey="space" stroke="var(--text-muted)" tick={{ fontSize: 10, fontFamily: 'sans-serif' }} />
                  <YAxis
                    stroke="var(--text-muted)"
                    tick={{ fontSize: 10, fontFamily: 'monospace' }}
                    tickFormatter={(v) => `${v.toFixed(0)} MB`}
                    width={50}
                  />
                  <Tooltip
                    content={<CustomTooltip />}
                    cursor={{ fill: 'rgba(56, 189, 248, 0.06)', rx: 6, ry: 6 }}
                  />
                  <Bar dataKey="sizeMb" name="Space Size" radius={[6, 6, 0, 0]} unit="MB">
                    {heapSpacesData.map((entry, index) => (
                      <Cell
                        key={`heap-cell-${index}`}
                        fill={`url(#${GRADIENT_BAR_IDS[index % GRADIENT_BAR_IDS.length]})`}
                        stroke={ENTERPRISE_PALETTE.cyan.stroke}
                        strokeOpacity={0.3}
                      />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

      </div>

      {/* ─── Row 2: GC Pause Durations & Active Async Handles ──────────────────── */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

        {/* Card 3: Garbage Collection (GC) Pause Times */}
        <div
          className="p-6 rounded-2xl border transition-all duration-300 shadow-sm flex flex-col justify-between relative overflow-hidden backdrop-blur-xl group"
          style={{
            backgroundColor: 'var(--bg-surface)',
            borderColor: 'var(--border-subtle)',
          }}
        >
          <div className="absolute top-0 left-0 right-0 h-[1px] bg-gradient-to-r from-transparent via-purple-500/30 to-transparent" />

          <div>
            <div className="flex items-center justify-between mb-5 flex-wrap gap-3">
              <div className="flex items-center gap-3">
                <div
                  className="p-2.5 rounded-xl flex items-center justify-center border border-purple-500/20"
                  style={{ backgroundColor: ENTERPRISE_PALETTE.violet.glow, color: ENTERPRISE_PALETTE.violet.stroke }}
                >
                  <Trash2 size={18} />
                </div>
                <div>
                  <h3 className="text-xs font-bold uppercase tracking-widest" style={{ color: 'var(--text-primary)' }}>
                    V8 GC Pause Durations
                  </h3>
                  <p className="text-[11px] mt-0.5" style={{ color: 'var(--text-muted)' }}>
                    Garbage collection duration (ms) by Major, Minor, Incremental GC
                  </p>
                </div>
              </div>

              <div className="px-3 py-1 rounded-lg bg-purple-500/10 text-purple-300 font-mono text-xs font-bold border border-purple-500/20">
                Peak GC: {maxGcMs.toFixed(1)} ms
              </div>
            </div>

            {gcData.length === 0 ? (
              <div className="h-52 flex items-center justify-center text-xs font-mono" style={{ color: 'var(--text-muted)' }}>
                No GC pauses recorded in current window
              </div>
            ) : (
              <ResponsiveContainer width="100%" height={210}>
                <BarChart data={gcData} margin={{ top: 10, right: 10, left: -15, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--border-subtle)" strokeOpacity={0.12} vertical={false} />
                  <XAxis dataKey="kind" stroke="var(--text-muted)" tick={{ fontSize: 10, fontFamily: 'sans-serif' }} />
                  <YAxis
                    stroke="var(--text-muted)"
                    tick={{ fontSize: 10, fontFamily: 'monospace' }}
                    tickFormatter={(v) => `${v.toFixed(0)} ms`}
                    width={50}
                  />
                  <Tooltip
                    content={<CustomTooltip />}
                    cursor={{ fill: 'rgba(192, 132, 252, 0.06)', rx: 6, ry: 6 }}
                  />
                  <Bar dataKey="durationMs" name="Total Pause (ms)" radius={[6, 6, 0, 0]} unit="ms">
                    {gcData.map((entry, index) => (
                      <Cell
                        key={`gc-cell-${index}`}
                        fill={index % 2 === 0 ? 'url(#barGradViolet)' : 'url(#barGradIndigo)'}
                        stroke={ENTERPRISE_PALETTE.violet.stroke}
                        strokeOpacity={0.3}
                      />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        {/* Card 4: Active Libuv Async Handles Distribution */}
        <div
          className="p-6 rounded-2xl border transition-all duration-300 shadow-sm flex flex-col justify-between relative overflow-hidden backdrop-blur-xl group"
          style={{
            backgroundColor: 'var(--bg-surface)',
            borderColor: 'var(--border-subtle)',
          }}
        >
          <div className="absolute top-0 left-0 right-0 h-[1px] bg-gradient-to-r from-transparent via-indigo-500/30 to-transparent" />

          <div>
            <div className="flex items-center justify-between mb-5 flex-wrap gap-3">
              <div className="flex items-center gap-3">
                <div
                  className="p-2.5 rounded-xl flex items-center justify-center border border-indigo-500/20"
                  style={{ backgroundColor: ENTERPRISE_PALETTE.indigo.glow, color: ENTERPRISE_PALETTE.indigo.stroke }}
                >
                  <Layers size={18} />
                </div>
                <div>
                  <h3 className="text-xs font-bold uppercase tracking-widest" style={{ color: 'var(--text-primary)' }}>
                    Libuv Async Handles Breakdown
                  </h3>
                  <p className="text-[11px] mt-0.5" style={{ color: 'var(--text-muted)' }}>
                    Active async handles keeping event loop active
                  </p>
                </div>
              </div>

              <div className="px-3 py-1 rounded-lg bg-indigo-500/10 text-indigo-300 font-mono text-xs font-bold border border-indigo-500/20">
                Active Handles: {totalHandles}
              </div>
            </div>

            {handlesData.length === 0 ? (
              <div className="h-52 flex items-center justify-center text-xs font-mono" style={{ color: 'var(--text-muted)' }}>
                No active libuv handles breakdown available
              </div>
            ) : (
              <ResponsiveContainer width="100%" height={210}>
                <BarChart layout="vertical" data={handlesData} margin={{ top: 5, right: 20, left: 35, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--border-subtle)" strokeOpacity={0.12} horizontal={false} />
                  <XAxis type="number" stroke="var(--text-muted)" tick={{ fontSize: 10, fontFamily: 'monospace' }} allowDecimals={false} />
                  <YAxis dataKey="type" type="category" stroke="var(--text-muted)" tick={{ fontSize: 10, fontFamily: 'sans-serif' }} width={95} />
                  <Tooltip
                    content={<CustomTooltip />}
                    cursor={{ fill: 'rgba(129, 140, 248, 0.06)', rx: 6, ry: 6 }}
                  />
                  <Bar dataKey="count" name="Active Handles" radius={[0, 6, 6, 0]}>
                    {handlesData.map((entry, index) => (
                      <Cell
                        key={`handle-cell-${index}`}
                        fill={`url(#${GRADIENT_BAR_IDS[index % GRADIENT_BAR_IDS.length]})`}
                      />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

      </div>
    </div>
  );
}
