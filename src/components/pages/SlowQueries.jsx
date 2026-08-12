import React, { useState, useCallback } from 'react';
import { RefreshCw, Filter, ExternalLink } from 'lucide-react';
import { Select } from '../common/Select';
import { Input } from '../common/Input';
import { DateRangePicker } from '../common/DateRangePicker';
import { Table } from '../common/Table';
import { Modal } from '../common/Modal';
import { Spinner } from '../common/Spinner';
import { useConfig } from '../../context/ConfigContext';
import { OBSERVABILITY_PATH } from '../../config/services';
import { useApi } from '../../hooks/useApi';
import { format } from 'date-fns';


const LIMIT_OPTIONS = ['20', '50', '100'].map(v => ({ value: v, label: `${v} rows` }));

export function SlowQueries() {
  const { buildUrl, services } = useConfig();
  const [service,  setService]  = useState('');
  const [model,    setModel]    = useState('');
  const [operation,setOp]       = useState('');
  const [from,     setFrom]     = useState('');
  const [to,       setTo]       = useState('');
  const [limit,    setLimit]    = useState('50');
  const [offset,   setOffset]   = useState(0);

  // Selected row for byte-offset detail
  const [selected,   setSelected]   = useState(null);
  const [rawEntry,   setRawEntry]   = useState(null);
  const [rawLoading, setRawLoading] = useState(false);

  const SERVICE_OPTIONS = [
    { value: '', label: 'All Services' },
    ...services.map(s => ({ value: s.prefix || s.id, label: s.label })),
  ];

  const slowUrl = buildUrl('collector', '/logs/query/slow', {
    service, model, operation, limit, offset,
    from: from ? new Date(from).toISOString() : '',
    to:   to   ? new Date(to).toISOString()   : '',
  });
  const { data: slowData, loading, execute: refetch } = useApi(slowUrl);

  const rows = Array.isArray(slowData) ? slowData : [];

  const fetchRawEntry = async (row) => {
    setSelected(row);
    setRawEntry(null);
    setRawLoading(true);
    try {
      const url = buildRawUrl(`${OBSERVABILITY_PATH}/logs/query/entry`, {
        file_path: row.file_path,
        byte_offset: row.byte_offset,
      });
      const res = await fetch(url);
      if (res.ok) setRawEntry(await res.json());
    } catch { /* ignore */ }
    finally { setRawLoading(false); }
  };

  const columns = [
    { key: 'ts', label: 'Timestamp', width: '140px', render: v => <span className="font-mono text-xs" style={{ color: 'var(--text-muted)' }}>{v ? format(new Date(v), 'HH:mm:ss.SSS') : '—'}</span> },
    { key: 'service', label: 'Service', width: '120px', render: v => <span className="text-xs font-mono" style={{ color: 'var(--text-secondary)' }}>{v}</span> },
    { key: 'model', label: 'Model', width: '100px', render: v => <span className="font-mono text-xs font-semibold" style={{ color: 'var(--accent)' }}>{v}</span> },
    { key: 'operation', label: 'Operation', width: '100px', render: v => <span className="font-mono text-xs" style={{ color: 'var(--text-secondary)' }}>{v}</span> },
    {
      key: 'duration_ms', label: 'Duration', sortable: true, width: '100px',
      render: v => (
        <span className="font-semibold" style={{ color: v > 1000 ? '#ef4444' : v > 500 ? '#f59e0b' : '#10b981' }}>
          {v?.toFixed(1)} ms
        </span>
      )
    },
    {
      key: 'slow', label: 'Slow', width: '60px',
      render: v => <span style={{ color: v ? '#f59e0b' : '#10b981' }}>{v ? '⚠ Yes' : '✓ No'}</span>
    },
    {
      key: 'trace_id', label: 'Trace ID', width: '180px',
      render: v => v ? <span className="font-mono text-xs" style={{ color: 'var(--accent)' }}>{v}</span> : '—'
    },
    {
      key: 'id', label: 'Detail', sortable: false, width: '60px',
      render: (_, row) => (
        <button
          onClick={e => { e.stopPropagation(); fetchRawEntry(row); }}
          className="text-xs flex items-center gap-1 hover:opacity-80"
          style={{ color: 'var(--accent)' }}
        >
          <ExternalLink size={11} /> View
        </button>
      )
    }
  ];

  return (
    <div className="p-6 space-y-5 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold" style={{ color: 'var(--text-primary)' }}>Slow Queries</h2>
          <p className="text-sm mt-0.5" style={{ color: 'var(--text-muted)' }}>
            Queries exceeding the 200 ms threshold
          </p>
        </div>
        <button onClick={refetch} className="flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium hover:opacity-80" style={{ backgroundColor: 'var(--accent)', color: '#fff' }} id="slow-refresh">
          <RefreshCw size={14} className={loading ? 'animate-spin' : ''} /> Refresh
        </button>
      </div>

      {/* Filters */}
      <div className="rounded-xl border p-4" style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)' }}>
        <div className="flex items-center gap-2 mb-3">
          <Filter size={13} style={{ color: 'var(--accent)' }} />
          <span className="text-xs font-semibold uppercase tracking-wide" style={{ color: 'var(--text-secondary)' }}>Filters</span>
        </div>
        <div className="flex flex-wrap gap-3">
          <Select id="slow-service" label="Service" value={service} options={SERVICE_OPTIONS} onChange={e => setService(e.target.value)} className="w-44" />
          <Input id="slow-model" label="Model" placeholder="e.g. users" value={model} onChange={e => setModel(e.target.value)} className="w-32" />
          <Input id="slow-op" label="Operation" placeholder="e.g. findMany" value={operation} onChange={e => setOp(e.target.value)} className="w-32" />
          <Select id="slow-limit" label="Limit" value={limit} options={LIMIT_OPTIONS} onChange={e => setLimit(e.target.value)} className="w-32" />
          <DateRangePicker from={from} to={to} onFromChange={setFrom} onToChange={setTo} className="flex-1" />
          <div className="flex items-end">
            <button onClick={refetch} className="px-4 py-2 rounded-lg text-sm font-medium hover:opacity-80" style={{ backgroundColor: 'var(--accent)', color: '#fff' }}>Apply</button>
          </div>
        </div>
      </div>

      {/* Pagination */}
      {rows.length > 0 && (
        <div className="flex items-center gap-3 text-sm">
          <button
            onClick={() => setOffset(Math.max(0, offset - parseInt(limit)))}
            disabled={offset === 0}
            className="px-3 py-1.5 rounded-lg hover:opacity-80 disabled:opacity-40"
            style={{ backgroundColor: 'var(--bg-elevated)', color: 'var(--text-secondary)' }}
          >
            ← Prev
          </button>
          <span style={{ color: 'var(--text-muted)' }}>Offset: {offset}</span>
          <button
            onClick={() => setOffset(offset + parseInt(limit))}
            disabled={rows.length < parseInt(limit)}
            className="px-3 py-1.5 rounded-lg hover:opacity-80 disabled:opacity-40"
            style={{ backgroundColor: 'var(--bg-elevated)', color: 'var(--text-secondary)' }}
          >
            Next →
          </button>
        </div>
      )}

      <Table columns={columns} rows={rows} loading={loading} keyField="id" emptyMessage="No slow queries found" />

      {/* Detail modal */}
      <Modal isOpen={!!selected} onClose={() => setSelected(null)} title={`Raw Entry — ${selected?.model}.${selected?.operation}`}>
        {rawLoading ? (
          <div className="flex justify-center py-8"><Spinner size={24} /></div>
        ) : rawEntry ? (
          <pre className="text-xs font-mono p-4 rounded-lg overflow-auto" style={{ backgroundColor: 'var(--bg-base)', color: 'var(--text-secondary)', maxHeight: '400px' }}>
            {JSON.stringify(rawEntry, null, 2)}
          </pre>
        ) : (
          <p className="text-sm text-center py-8" style={{ color: 'var(--text-muted)' }}>Could not read raw entry</p>
        )}
      </Modal>
    </div>
  );
}
