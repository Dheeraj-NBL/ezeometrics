import React, { useState } from 'react';
import { RefreshCw, Filter, RotateCcw } from 'lucide-react';
import { Select } from '../common/Select';
import { DateRangePicker } from '../common/DateRangePicker';
import { Table } from '../common/Table';
import { LatencyChart } from '../charts/LatencyChart';
import { TimeseriesChart } from '../charts/TimeseriesChart';
import { useConfig } from '../../context/ConfigContext';
import { OBSERVABILITY_PATH } from '../../config/services';
import { useApi } from '../../hooks/useApi';

export const GRANULARITY_OPTIONS = [
  { value: '1m',  label: '1 Minute' },
  { value: '5m',  label: '5 Minutes' },
  { value: '15m', label: '15 Minutes' },
  { value: '1h',  label: '1 Hour' },
  { value: '6h',  label: '6 Hours' },
  { value: '12h', label: '12 Hours' },
  { value: '24h', label: '24 Hours (1 Day)' },
  { value: '7d',  label: '7 Days' },
];

export function ApiMetrics() {
  const { buildUrl, buildRawUrl, services } = useConfig();

  // Draft filter states (changed by inputs, applied on button click)
  const [draftService,     setDraftService]     = useState('');
  const [draftFrom,        setDraftFrom]        = useState('');
  const [draftTo,          setDraftTo]          = useState('');
  const [draftGranularity, setDraftGranularity] = useState('1m');

  // Applied filter states (used for API requests)
  const [appliedFilters, setAppliedFilters] = useState({
    service: '',
    from: '',
    to: '',
    granularity: '1m',
  });

  const SERVICE_OPTIONS = [
    { value: '', label: 'All Services' },
    ...services.map(s => ({ value: s.prefix || s.id, label: s.label })),
  ];

  // API metrics
  const metricsUrl = buildUrl('collector', '/metrics/api', {
    service: appliedFilters.service,
    from: appliedFilters.from ? new Date(appliedFilters.from).toISOString() : '',
    to:   appliedFilters.to   ? new Date(appliedFilters.to).toISOString()   : ''
  });
  const { data: metricsData, loading: metricsLoading, execute: refetchMetrics } = useApi(metricsUrl);

  // Timeseries
  const tsUrl = buildUrl('collector', '/logs/query/timeseries', {
    service: appliedFilters.service,
    granularity: appliedFilters.granularity,
    from: appliedFilters.from ? new Date(appliedFilters.from).toISOString() : '',
    to:   appliedFilters.to   ? new Date(appliedFilters.to).toISOString()   : '',
  });
  const { data: tsData, loading: tsLoading, execute: refetchTs } = useApi(tsUrl);

  // Apply filters handler
  const handleApply = () => {
    setAppliedFilters({
      service: draftService,
      from: draftFrom,
      to: draftTo,
      granularity: draftGranularity,
    });
  };

  // Clear / Reset filters handler
  const handleClear = () => {
    setDraftService('');
    setDraftFrom('');
    setDraftTo('');
    setDraftGranularity('1m');
    setAppliedFilters({
      service: '',
      from: '',
      to: '',
      granularity: '1m',
    });
  };

  const refresh = () => { refetchMetrics(); refetchTs(); };

  const routes = metricsData?.routes || (Array.isArray(metricsData) ? metricsData : []);

  // Chart data
  const chartData = (tsData?.datapoints || []).map(dp => ({
    time: dp.bucket?.split('T')[1]?.slice(0, 5) || dp.bucket,
    P50: dp.p50,
    P95: dp.p95,
    P99: dp.p99,
    Avg: dp.avg_ms,
  }));

  const tsChartData = (tsData?.datapoints || []).map(dp => ({
    time: dp.bucket?.split('T')[1]?.slice(0, 5) || dp.bucket,
    Requests: dp.count,
    Errors: dp.error_count,
  }));

  const columns = [
    { key: 'route', label: 'Route', render: v => <span className="font-mono text-xs" style={{ color: 'var(--text-primary)' }}>{v}</span> },
    { key: 'count', label: 'Requests', sortable: true, width: '100px' },
    {
      key: 'error_rate', label: 'Error Rate', sortable: true, width: '100px',
      render: v => {
        const n = parseFloat(v || 0);
        return <span style={{ color: n > 5 ? '#ef4444' : n > 1 ? '#f59e0b' : '#10b981', fontWeight: 600 }}>{n}%</span>;
      }
    },
    { key: 'handler_p50', label: 'P50', sortable: true, width: '80px', render: v => `${v != null ? Number(v).toFixed(1) : '—'} ms` },
    { key: 'handler_p95', label: 'P95', sortable: true, width: '80px', render: v => `${v != null ? Number(v).toFixed(1) : '—'} ms` },
    { key: 'handler_p99', label: 'P99', sortable: true, width: '80px', render: v => <span style={{ color: v > 500 ? '#ef4444' : 'var(--text-primary)' }}>{v != null ? `${Number(v).toFixed(1)} ms` : '—'}</span> },
    { key: 'total_p50', label: 'Total P50', sortable: true, width: '90px', render: v => `${v != null ? Number(v).toFixed(1) : '—'} ms` },
    { key: 'total_p95', label: 'Total P95', sortable: true, width: '90px', render: v => `${v != null ? Number(v).toFixed(1) : '—'} ms` },
    { key: 'total_p99', label: 'Total P99', sortable: true, width: '90px', render: v => `${v != null ? Number(v).toFixed(1) : '—'} ms` },
  ];

  return (
    <div className="p-6 space-y-5 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold" style={{ color: 'var(--text-primary)' }}>API Metrics</h2>
          <p className="text-sm mt-0.5" style={{ color: 'var(--text-muted)' }}>
            Route throughput, error rates, and latency percentiles
          </p>
        </div>
        <button
          onClick={refresh}
          className="flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-all hover:opacity-80 cursor-pointer"
          style={{ backgroundColor: 'var(--accent)', color: '#fff' }}
          id="api-metrics-refresh"
        >
          <RefreshCw size={14} className={metricsLoading || tsLoading ? 'animate-spin' : ''} />
          Refresh
        </button>
      </div>

      {/* Filters */}
      <div
        className="rounded-xl border p-4"
        style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)' }}
      >
        <div className="flex items-center gap-2 mb-3">
          <Filter size={13} style={{ color: 'var(--accent)' }} />
          <span className="text-xs font-semibold uppercase tracking-wide" style={{ color: 'var(--text-secondary)' }}>Filters</span>
        </div>
        <div className="flex flex-wrap gap-3">
          <Select id="api-service" label="Service" value={draftService} options={SERVICE_OPTIONS} onChange={e => setDraftService(e.target.value)} className="w-44" />
          <Select id="api-granularity" label="Granularity" value={draftGranularity} options={GRANULARITY_OPTIONS} onChange={e => setDraftGranularity(e.target.value)} className="w-40" />
          <DateRangePicker from={draftFrom} to={draftTo} onFromChange={setDraftFrom} onToChange={setDraftTo} className="flex-1" />
          <div className="flex items-end gap-2">
            <button
              onClick={handleApply}
              className="px-5 py-2 rounded-lg text-sm font-semibold hover:opacity-90 cursor-pointer transition-all shadow-sm"
              style={{ backgroundColor: 'var(--accent)', color: '#fff' }}
            >
              Apply
            </button>

            {(appliedFilters.from || appliedFilters.to || appliedFilters.granularity !== '1m' || appliedFilters.service !== '') && (
              <button
                onClick={handleClear}
                className="flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-medium hover:opacity-90 cursor-pointer transition-all border"
                style={{ backgroundColor: 'var(--bg-elevated)', color: 'var(--text-secondary)', borderColor: 'var(--border-subtle)' }}
              >
                <RotateCcw size={12} />
                Clear
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
        <LatencyChart data={chartData} title="Latency Percentiles (P50 / P95 / P99)" />
        <TimeseriesChart
          data={tsChartData}
          title="Request Volume & Errors"
          metrics={[
            { key: 'Requests', label: 'Total Requests' },
            { key: 'Errors', label: 'Error Count' },
          ]}
        />
      </div>

      {/* Table */}
      <Table columns={columns} rows={routes} loading={metricsLoading} keyField="route" emptyMessage="No route data found" />
    </div>
  );
}
