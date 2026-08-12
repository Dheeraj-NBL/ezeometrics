import React, { useState } from 'react';
import { RefreshCw, Filter, Database, RotateCcw } from 'lucide-react';
import { Select } from '../common/Select';
import { Input } from '../common/Input';
import { DateRangePicker } from '../common/DateRangePicker';
import { Table } from '../common/Table';
import { HistogramChart } from '../charts/HistogramChart';
import { TimeseriesChart } from '../charts/TimeseriesChart';
import { LatencyChart } from '../charts/LatencyChart';
import { useConfig } from '../../context/ConfigContext';
import { OBSERVABILITY_PATH } from '../../config/services';
import { useApi } from '../../hooks/useApi';
import { GRANULARITY_OPTIONS } from './ApiMetrics';

export function DbMetrics() {
  const { buildRawUrl, services } = useConfig();

  // Draft filter states
  const [draftService,     setDraftService]     = useState('');
  const [draftModel,       setDraftModel]       = useState('');
  const [draftFrom,        setDraftFrom]        = useState('');
  const [draftTo,          setDraftTo]          = useState('');
  const [draftGranularity, setDraftGranularity] = useState('1m');

  // Applied filter states
  const [appliedFilters, setAppliedFilters] = useState({
    service: '',
    model: '',
    from: '',
    to: '',
    granularity: '1m',
  });

  const [selectedRow, setSelectedRow] = useState(null);

  const SERVICE_OPTIONS = [
    { value: '', label: 'All Services' },
    ...services.map(s => ({ value: s.prefix || s.id, label: s.label })),
  ];

  const queryUrl = buildRawUrl(`${OBSERVABILITY_PATH}/metrics/query`, {
    service: appliedFilters.service,
    model: appliedFilters.model,
    from: appliedFilters.from ? new Date(appliedFilters.from).toISOString() : '',
    to:   appliedFilters.to   ? new Date(appliedFilters.to).toISOString()   : '',
  });
  const { data: queryData, loading: queryLoading, execute: refetchQuery } = useApi(queryUrl);

  const tsUrl = buildRawUrl(`${OBSERVABILITY_PATH}/logs/query/timeseries`, {
    service: appliedFilters.service,
    model: selectedRow?.model || appliedFilters.model,
    operation: selectedRow?.operation || '',
    granularity: appliedFilters.granularity,
    from: appliedFilters.from ? new Date(appliedFilters.from).toISOString() : '',
    to:   appliedFilters.to   ? new Date(appliedFilters.to).toISOString()   : '',
  });
  const { data: tsData, execute: refetchTs } = useApi(tsUrl);

  const handleApply = () => {
    setAppliedFilters({
      service: draftService,
      model: draftModel,
      from: draftFrom,
      to: draftTo,
      granularity: draftGranularity,
    });
  };

  const handleClear = () => {
    setDraftService('');
    setDraftModel('');
    setDraftFrom('');
    setDraftTo('');
    setDraftGranularity('1m');
    setAppliedFilters({
      service: '',
      model: '',
      from: '',
      to: '',
      granularity: '1m',
    });
  };

  const refresh = () => { refetchQuery(); refetchTs(); };

  // Flexible parser for array / object response schemas
  const queries = Array.isArray(queryData?.queries)
    ? queryData.queries
    : (Array.isArray(queryData?.data)
        ? queryData.data
        : (Array.isArray(queryData) ? queryData : []));

  const columns = [
    {
      key: 'model',
      label: 'Model',
      render: (v, r) => (
        <div className="flex items-center gap-1.5 font-mono text-xs font-semibold" style={{ color: 'var(--accent)' }}>
          <Database size={12} />
          <span>{v || r.name || '—'}</span>
        </div>
      )
    },
    {
      key: 'operation',
      label: 'Operation',
      render: v => <span className="font-mono text-xs px-2 py-0.5 rounded bg-[var(--bg-elevated)]" style={{ color: 'var(--text-primary)' }}>{v || 'query'}</span>
    },
    { key: 'count',     label: 'Count',     sortable: true, width: '90px' },
    { key: 'p50',       label: 'P50',       sortable: true, width: '90px', render: v => `${v != null ? Number(v).toFixed(1) : '—'} ms` },
    { key: 'p95',       label: 'P95',       sortable: true, width: '90px', render: v => `${v != null ? Number(v).toFixed(1) : '—'} ms` },
    {
      key: 'p99', label: 'P99', sortable: true, width: '90px',
      render: v => <span style={{ color: v > 100 ? '#ef4444' : 'var(--text-primary)', fontWeight: 600 }}>{v != null ? `${Number(v).toFixed(1)} ms` : '—'}</span>
    },
  ];

  // Timeseries chart data
  const tsChartData = (tsData?.datapoints || []).map(dp => ({
    time: dp.bucket?.split('T')[1]?.slice(0, 5) || dp.bucket,
    P50: dp.p50,
    P95: dp.p95,
    P99: dp.p99,
    Avg: dp.avg_ms,
  }));

  return (
    <div className="p-6 space-y-5 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold" style={{ color: 'var(--text-primary)' }}>DB Query Metrics</h2>
          <p className="text-sm mt-0.5" style={{ color: 'var(--text-muted)' }}>
            Prisma database query performance by model and operation
          </p>
        </div>
        <button onClick={refresh} className="flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium hover:opacity-80 cursor-pointer" style={{ backgroundColor: 'var(--accent)', color: '#fff' }} id="db-metrics-refresh">
          <RefreshCw size={14} className={queryLoading ? 'animate-spin' : ''} /> Refresh
        </button>
      </div>

      {/* Filters */}
      <div className="rounded-xl border p-4" style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)' }}>
        <div className="flex items-center gap-2 mb-3">
          <Filter size={13} style={{ color: 'var(--accent)' }} />
          <span className="text-xs font-semibold uppercase tracking-wide" style={{ color: 'var(--text-secondary)' }}>Filters</span>
        </div>
        <div className="flex flex-wrap gap-3">
          <Select id="db-service" label="Service" value={draftService} options={SERVICE_OPTIONS} onChange={e => setDraftService(e.target.value)} className="w-44" />
          <Input id="db-model" label="Model" placeholder="e.g. users" value={draftModel} onChange={e => setDraftModel(e.target.value)} className="w-36" />
          <Select id="db-granularity" label="Granularity" value={draftGranularity} options={GRANULARITY_OPTIONS} onChange={e => setDraftGranularity(e.target.value)} className="w-40" />
          <DateRangePicker from={draftFrom} to={draftTo} onFromChange={setDraftFrom} onToChange={setDraftTo} className="flex-1" />
          <div className="flex items-end gap-2">
            <button onClick={handleApply} className="px-5 py-2 rounded-lg text-sm font-semibold hover:opacity-90 cursor-pointer transition-all shadow-sm" style={{ backgroundColor: 'var(--accent)', color: '#fff' }}>Apply</button>
            {(appliedFilters.from || appliedFilters.to || appliedFilters.granularity !== '1m' || appliedFilters.service !== '' || appliedFilters.model !== '') && (
              <button onClick={handleClear} className="flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-medium hover:opacity-90 cursor-pointer transition-all border" style={{ backgroundColor: 'var(--bg-elevated)', color: 'var(--text-secondary)', borderColor: 'var(--border-subtle)' }}>
                <RotateCcw size={12} /> Clear
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
        <LatencyChart data={tsChartData} title={selectedRow ? `${selectedRow.model}.${selectedRow.operation} — Latency` : 'Query Latency (select row)'} />
        <HistogramChart datapoint={(tsData?.datapoints || [])[0]} />
      </div>

      {/* Table */}
      <p className="text-xs" style={{ color: 'var(--text-muted)' }}>Click a row to view its timeseries chart</p>
      <Table
        columns={columns}
        rows={queries}
        loading={queryLoading}
        onRowClick={row => { setSelectedRow(row); refetchTs(); }}
        keyField={(r, idx) => r.id || `${r.model}_${r.operation}_${idx}`}
        emptyMessage="No query metrics found. Make sure Prisma log metrics endpoint is responding."
      />
    </div>
  );
}
