import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, GitBranch, Clock, AlertCircle } from 'lucide-react';
import { Input } from '../common/Input';
import { Badge } from '../common/Badge';
import { Spinner } from '../common/Spinner';
import { useConfig } from '../../context/ConfigContext';
import { OBSERVABILITY_PATH } from '../../config/services';

function StatusBadge({ code }) {
  const color = code >= 500 ? '#ef4444' : code >= 400 ? '#f59e0b' : '#10b981';
  return (
    <span className="font-mono text-xs px-2 py-0.5 rounded" style={{ backgroundColor: `${color}22`, color }}>
      {code}
    </span>
  );
}

export function Traces() {
  const { buildRawUrl } = useConfig();
  const [searchParams] = useSearchParams();
  const [traceId, setTraceId] = useState('');
  const [inputVal, setInputVal] = useState('');
  const [spans, setSpans] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [selectedSpan, setSelectedSpan] = useState(null);

  const fetchTrace = async (overrideId) => {
    const tid = (overrideId ?? inputVal).trim();
    if (!tid) return;
    setTraceId(tid);
    setInputVal(tid);
    setLoading(true);
    setError(null);
    setSelectedSpan(null);
    try {
      const res = await fetch(buildRawUrl(`${OBSERVABILITY_PATH}/trace/${encodeURIComponent(tid)}`));
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      setSpans(data.spans || []);
    } catch (e) {
      setError(e.message);
      setSpans([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const qId = searchParams.get('id');
    if (qId) {
      fetchTrace(qId);
    }
  }, [searchParams]);

  const maxDuration = Math.max(...spans.map(s => s.duration_ms || 0), 1);

  return (
    <div className="p-6 space-y-5 animate-fade-in">
      {/* Header */}
      <div>
        <h2 className="text-xl font-bold" style={{ color: 'var(--text-primary)' }}>Distributed Trace Explorer</h2>
        <p className="text-sm mt-0.5" style={{ color: 'var(--text-muted)' }}>
          Waterfall view of a single request across all services
        </p>
      </div>

      {/* Search */}
      <div className="flex gap-3">
        <Input
          id="trace-search"
          placeholder="Enter trace ID — e.g. trc_1786107335884_u6177bn9b"
          icon={GitBranch}
          value={inputVal}
          onChange={e => setInputVal(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && fetchTrace()}
          className="flex-1"
        />
        <button
          onClick={fetchTrace}
          disabled={!inputVal.trim() || loading}
          className="flex items-center gap-2 px-5 py-2 rounded-lg text-sm font-medium hover:opacity-80 disabled:opacity-50 transition-all self-end"
          style={{ backgroundColor: 'var(--accent)', color: '#fff' }}
          id="trace-search-btn"
        >
          <Search size={14} />
          Trace
        </button>
      </div>

      {/* Error */}
      {error && (
        <div className="flex items-center gap-2 rounded-lg px-4 py-3 text-sm" style={{ borderColor: 'rgba(239,68,68,0.3)', backgroundColor: 'rgba(239,68,68,0.1)', color: '#ef4444', border: '1px solid rgba(239,68,68,0.3)' }}>
          <AlertCircle size={14} /> {error}
        </div>
      )}

      {loading && <div className="flex justify-center py-12"><Spinner size={28} /></div>}

      {/* Waterfall */}
      {!loading && spans.length > 0 && (
        <div className="space-y-3">
          {/* Header row */}
          <div className="flex items-center gap-4 px-4 text-xs uppercase tracking-wide" style={{ color: 'var(--text-muted)' }}>
            <span className="w-32">Service</span>
            <span className="w-48">Route / Operation</span>
            <span className="w-16">Status</span>
            <span className="w-20">Duration</span>
            <span className="flex-1">Timeline</span>
          </div>

          {spans.map((span, i) => {
            const widthPct = Math.max((span.duration_ms / maxDuration) * 100, 2);
            const barColor = span.status >= 500 ? '#ef4444'
              : span.status >= 400 ? '#f59e0b'
              : 'var(--accent)';

            return (
              <div
                key={i}
                onClick={() => setSelectedSpan(selectedSpan === i ? null : i)}
                className="rounded-xl border p-4 cursor-pointer transition-all duration-150 hover:scale-[1.005]"
                style={{
                  backgroundColor: 'var(--bg-surface)',
                  borderColor: selectedSpan === i ? 'var(--accent)' : 'var(--border-subtle)',
                  boxShadow: selectedSpan === i ? '0 0 0 1px var(--accent)' : undefined,
                }}
              >
                <div className="flex items-center gap-4">
                  <span className="w-32 text-xs font-semibold truncate" style={{ color: 'var(--text-primary)' }}>
                    {span.service}
                  </span>
                  <span className="w-48 font-mono text-xs truncate" style={{ color: 'var(--text-secondary)' }}>
                    {span.method && `${span.method} `}{span.route || span.operation || '—'}
                  </span>
                  <span className="w-16"><StatusBadge code={span.status} /></span>
                  <span className="w-20 font-mono text-xs flex items-center gap-1" style={{ color: 'var(--text-muted)' }}>
                    <Clock size={10} />{span.duration_ms?.toFixed(1)} ms
                  </span>
                  <div className="flex-1 h-2 rounded-full" style={{ backgroundColor: 'var(--bg-elevated)' }}>
                    <div
                      className="waterfall-bar"
                      style={{ backgroundColor: barColor, width: `${widthPct}%`, opacity: 0.85 }}
                    />
                  </div>
                </div>

                {/* Expanded detail */}
                {selectedSpan === i && (
                  <div
                    className="mt-4 pt-4 border-t grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs"
                    style={{ borderColor: 'var(--border-subtle)' }}
                  >
                    {[
                      ['Service', span.service],
                      ['Timestamp', span.timestamp],
                      ['Method', span.method],
                      ['Route', span.route],
                      ['Status', span.status],
                      ['Duration', `${span.duration_ms} ms`],
                    ].map(([k, v]) => (
                      <div key={k}>
                        <p className="text-[10px] uppercase tracking-wide mb-0.5" style={{ color: 'var(--text-muted)' }}>{k}</p>
                        <p style={{ color: 'var(--text-primary)' }}>{v ?? '—'}</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            );
          })}

          {/* Summary */}
          <div className="rounded-xl border px-5 py-3 flex items-center gap-6 text-sm" style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)' }}>
            <div>
              <span style={{ color: 'var(--text-muted)' }}>Spans: </span>
              <span className="font-semibold" style={{ color: 'var(--text-primary)' }}>{spans.length}</span>
            </div>
            <div>
              <span style={{ color: 'var(--text-muted)' }}>Total duration: </span>
              <span className="font-semibold" style={{ color: 'var(--text-primary)' }}>
                {spans.reduce((s, sp) => s + (sp.duration_ms || 0), 0).toFixed(1)} ms
              </span>
            </div>
            <div>
              <span style={{ color: 'var(--text-muted)' }}>Errors: </span>
              <span className="font-semibold" style={{ color: spans.some(s => s.status >= 500) ? '#ef4444' : '#10b981' }}>
                {spans.filter(s => s.status >= 500).length}
              </span>
            </div>
          </div>
        </div>
      )}

      {!loading && traceId && spans.length === 0 && !error && (
        <div className="text-center py-12 text-sm" style={{ color: 'var(--text-muted)' }}>
          No spans found for trace <code className="font-mono">{traceId}</code>
        </div>
      )}
    </div>
  );
}
