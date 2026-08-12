import React, { useState } from 'react';
import { Bell, RefreshCw, Clock, AlertTriangle } from 'lucide-react';
import { Table } from '../common/Table';
import { Badge } from '../common/Badge';
import { useConfig } from '../../context/ConfigContext';
import { OBSERVABILITY_PATH } from '../../config/services';
import { useApi } from '../../hooks/useApi';
import { format } from 'date-fns';

export function Alerts() {
  const { buildUrl } = useConfig();
  const [tab, setTab] = useState('rules');

  const rulesUrl  = buildUrl('collector', '/alerts/rules');
  const histUrl   = buildUrl('collector', '/alerts/history');

  const { data: rulesData,   loading: rulesLoading,   execute: refetchRules }   = useApi(rulesUrl);
  const { data: histData,    loading: histLoading,    execute: refetchHistory }  = useApi(histUrl);

  const rules   = Array.isArray(rulesData)  ? rulesData  : [];
  const history = Array.isArray(histData)   ? histData   : [];

  const ruleColumns = [
    { key: 'id',           label: 'ID',         width: '50px' },
    { key: 'rule_name',    label: 'Rule Name',  render: v => <span className="font-medium" style={{ color: 'var(--text-primary)' }}>{v}</span> },
    { key: 'rule_type',    label: 'Type',       render: v => <span className="font-mono text-xs" style={{ color: 'var(--accent)' }}>{v}</span> },
    { key: 'service',      label: 'Service' },
    {
      key: 'threshold', label: 'Threshold', width: '100px',
      render: v => <span className="font-mono">{v} ms</span>
    },
    { key: 'window_minutes', label: 'Window', width: '80px', render: v => `${v} min` },
  ];

  const histColumns = [
    { key: 'id',            label: 'ID',         width: '50px' },
    { key: 'rule_name',     label: 'Rule',       render: v => <span className="font-medium" style={{ color: 'var(--text-primary)' }}>{v}</span> },
    { key: 'rule_type',     label: 'Type',       render: v => <span className="font-mono text-xs" style={{ color: 'var(--accent)' }}>{v}</span> },
    { key: 'service',       label: 'Service' },
    {
      key: 'breached_value', label: 'Breached Value', width: '130px',
      render: v => <span className="font-semibold" style={{ color: '#ef4444' }}>{v}</span>
    },
    {
      key: 'notified_at', label: 'Notified At', width: '160px',
      render: v => (
        <span className="font-mono text-xs flex items-center gap-1" style={{ color: 'var(--text-muted)' }}>
          <Clock size={10} />
          {v ? format(new Date(v), 'MMM d, HH:mm:ss') : '—'}
        </span>
      )
    },
  ];

  return (
    <div className="p-6 space-y-5 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold" style={{ color: 'var(--text-primary)' }}>Alerts</h2>
          <p className="text-sm mt-0.5" style={{ color: 'var(--text-muted)' }}>Alert rules and breach history</p>
        </div>
        <button
          onClick={() => { refetchRules(); refetchHistory(); }}
          className="flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium hover:opacity-80"
          style={{ backgroundColor: 'var(--accent)', color: '#fff' }}
          id="alerts-refresh"
        >
          <RefreshCw size={14} className={(rulesLoading || histLoading) ? 'animate-spin' : ''} />
          Refresh
        </button>
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
        <div className="rounded-xl border p-4" style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)' }}>
          <p className="text-xs uppercase tracking-wide mb-1" style={{ color: 'var(--text-muted)' }}>Active Rules</p>
          <p className="text-3xl font-bold" style={{ color: 'var(--accent)' }}>{rules.length}</p>
        </div>
        <div className="rounded-xl border p-4" style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)' }}>
          <p className="text-xs uppercase tracking-wide mb-1" style={{ color: 'var(--text-muted)' }}>Total Breaches</p>
          <p className="text-3xl font-bold" style={{ color: '#ef4444' }}>{history.length}</p>
        </div>
        <div className="rounded-xl border p-4" style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)' }}>
          <p className="text-xs uppercase tracking-wide mb-1" style={{ color: 'var(--text-muted)' }}>Last Breach</p>
          <p className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>
            {history[0]?.notified_at ? format(new Date(history[0].notified_at), 'HH:mm:ss') : '—'}
          </p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 p-1 rounded-lg w-fit" style={{ backgroundColor: 'var(--bg-elevated)' }}>
        {[
          { id: 'rules',   label: 'Alert Rules',     icon: Bell },
          { id: 'history', label: 'Breach History',  icon: AlertTriangle },
        ].map(t => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className="flex items-center gap-2 px-4 py-2 rounded-md text-sm font-medium transition-all duration-150"
            style={{
              backgroundColor: tab === t.id ? 'var(--accent)' : 'transparent',
              color: tab === t.id ? '#fff' : 'var(--text-secondary)',
            }}
            id={`alerts-tab-${t.id}`}
          >
            <t.icon size={13} />
            {t.label}
          </button>
        ))}
      </div>

      {tab === 'rules' && (
        <Table columns={ruleColumns} rows={rules} loading={rulesLoading} keyField="id" emptyMessage="No alert rules configured" />
      )}
      {tab === 'history' && (
        <Table columns={histColumns} rows={history} loading={histLoading} keyField="id" emptyMessage="No breach history found" />
      )}
    </div>
  );
}
