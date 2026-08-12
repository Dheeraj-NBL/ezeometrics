import React, { useRef, useEffect } from 'react';
import { Play, Pause, Trash2, Wifi, WifiOff } from 'lucide-react';
import { Select } from '../common/Select';
import { Badge } from '../common/Badge';
import { useLiveTail } from '../../hooks/useLiveTail';
import { useConfig } from '../../context/ConfigContext';
import { format } from 'date-fns';
import { useState } from 'react';


export function LiveTail() {
  const { buildUrl, services } = useConfig();
  const [serviceId, setServiceId] = useState('user');
  const [autoScroll, setAutoScroll] = useState(true);
  const endRef = useRef(null);

  const SERVICE_OPTIONS = services.map(s => ({ value: s.id, label: s.label }));
  const svc = services.find(s => s.id === serviceId) || services[0];
  const tailUrl = buildUrl(serviceId, `${svc.logPath}/tail`);
  const { lines, connected, paused, setPaused, clear } = useLiveTail(tailUrl);

  useEffect(() => {
    if (autoScroll && !paused) {
      endRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [lines, autoScroll, paused]);

  const getLevelColor = (level) => {
    switch ((level || '').toLowerCase()) {
      case 'error': return '#ef4444';
      case 'warn':  return '#f59e0b';
      case 'info':  return '#3b82f6';
      case 'debug': return '#8b5cf6';
      default: return 'var(--text-secondary)';
    }
  };

  return (
    <div className="p-6 space-y-5 animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h2 className="text-xl font-bold" style={{ color: 'var(--text-primary)' }}>Live Tail</h2>
          <p className="text-sm mt-0.5" style={{ color: 'var(--text-muted)' }}>
            Real-time SSE log stream
          </p>
        </div>
        <div className="flex items-center gap-3">
          {/* Connection indicator */}
          <div className="flex items-center gap-1.5 text-xs">
            {connected
              ? <><Wifi size={13} className="text-green-400" /><span className="text-green-400">Connected</span></>
              : <><WifiOff size={13} className="text-red-400" /><span className="text-red-400">Disconnected</span></>
            }
          </div>
          {/* Line count */}
          <span className="text-xs px-2 py-1 rounded-full" style={{ backgroundColor: 'var(--bg-elevated)', color: 'var(--text-muted)' }}>
            {lines.length} lines
          </span>
        </div>
      </div>

      {/* Controls */}
      <div
        className="flex flex-wrap items-end gap-3 rounded-xl border p-4"
        style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)' }}
      >
        <Select
          id="tail-service"
          label="Service"
          value={serviceId}
          options={SERVICE_OPTIONS}
          onChange={e => setServiceId(e.target.value)}
          className="w-48"
        />
        <button
          onClick={() => setPaused(p => !p)}
          className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all hover:opacity-80"
          style={{ backgroundColor: paused ? '#10b981' : '#f59e0b', color: '#fff' }}
          id="tail-pause-resume"
        >
          {paused ? <><Play size={14} /> Resume</> : <><Pause size={14} /> Pause</>}
        </button>
        <button
          onClick={clear}
          className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all hover:opacity-80"
          style={{ backgroundColor: 'var(--bg-elevated)', color: 'var(--text-secondary)' }}
          id="tail-clear"
        >
          <Trash2 size={14} /> Clear
        </button>
        <label className="flex items-center gap-2 cursor-pointer text-sm" style={{ color: 'var(--text-secondary)' }}>
          <input
            type="checkbox"
            checked={autoScroll}
            onChange={e => setAutoScroll(e.target.checked)}
            className="accent-[var(--accent)] w-4 h-4"
          />
          Auto-scroll
        </label>
      </div>

      {/* Terminal panel */}
      <div
        className="rounded-xl border overflow-hidden"
        style={{ backgroundColor: '#050a14', borderColor: 'var(--border-subtle)' }}
      >
        {/* Terminal title bar */}
        <div
          className="flex items-center justify-between px-4 py-2.5 border-b"
          style={{ backgroundColor: 'var(--bg-elevated)', borderColor: 'var(--border-subtle)' }}
        >
          <div className="flex items-center gap-2">
            <div className="flex gap-1.5">
              <div className="w-3 h-3 rounded-full bg-red-500 opacity-80" />
              <div className="w-3 h-3 rounded-full bg-yellow-500 opacity-80" />
              <div className="w-3 h-3 rounded-full bg-green-500 opacity-80" />
            </div>
            <span className="text-xs font-mono ml-2" style={{ color: 'var(--text-muted)' }}>
              {svc.label} · /logs/tail
            </span>
          </div>
          {paused && (
            <span className="text-xs px-2 py-0.5 rounded-full" style={{ backgroundColor: 'rgba(245,158,11,0.15)', color: '#f59e0b' }}>
              PAUSED
            </span>
          )}
        </div>

        {/* Log output */}
        <div className="overflow-auto font-mono text-xs p-3 space-y-0.5" style={{ height: '520px' }}>
          {lines.length === 0 ? (
            <p style={{ color: 'var(--text-muted)' }} className="py-8 text-center">
              {connected ? 'Waiting for log events…' : 'Not connected. Check base URL and secret.'}
            </p>
          ) : (
            lines.map(line => (
              <div key={line._id} className="live-tail-line flex items-start gap-2">
                <span className="flex-shrink-0 text-[10px]" style={{ color: '#334155', width: '72px' }}>
                  {line.timestamp ? format(new Date(line.timestamp), 'HH:mm:ss.SSS') : ''}
                </span>
                {line.level && (
                  <span className="flex-shrink-0 w-12 text-right" style={{ color: getLevelColor(line.level) }}>
                    [{(line.level || '').toUpperCase().slice(0, 4)}]
                  </span>
                )}
                <span style={{ color: getLevelColor(line.level) }}>
                  {line.service && <span style={{ color: '#64748b' }}>[{line.service}] </span>}
                  {line.message}
                </span>
              </div>
            ))
          )}
          <div ref={endRef} />
        </div>
      </div>
    </div>
  );
}
