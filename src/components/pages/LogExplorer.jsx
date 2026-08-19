import React, { useState, useEffect, useCallback, useRef } from 'react';
import {
  Search, Filter, RefreshCw, Copy, Check, AlertCircle, FileText,
  Globe, Database, Clock, Layers, ArrowUpRight, ShieldAlert,
  Code2, ExternalLink, Terminal, ChevronDown, ChevronRight, Hash,
  AlertTriangle, Info, CheckCircle2, XCircle, X, RotateCcw, SlidersHorizontal, Sparkles
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { Select } from '../common/Select';
import { Input } from '../common/Input';
import { DateRangePicker } from '../common/DateRangePicker';
import { Badge } from '../common/Badge';
import { Modal } from '../common/Modal';
import { Spinner } from '../common/Spinner';
import { useConfig } from '../../context/ConfigContext';
import { useToast } from '../../context/ToastContext';
import { useAutoRefresh } from '../../hooks/useAutoRefresh';
import { LOG_LEVELS } from '../../config/services';
import { format, isValid } from 'date-fns';

const LEVEL_OPTIONS = [
  { value: '', label: 'All Levels' },
  ...LOG_LEVELS.map(l => ({ value: l, label: l.toUpperCase() })),
];

const LIMIT_OPTIONS = [
  { value: '100',  label: '100 rows'  },
  { value: '500',  label: '500 rows'  },
  { value: '1000', label: '1000 rows' },
  { value: '2000', label: '2000 rows' },
];

// ─── Clean Icon/Text Copy Button ─────────────────────────────────────────────
function CopyButton({ text, label = '', size = 12 }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = (e) => {
    e.stopPropagation();
    if (!text) return;
    const str = typeof text === 'object' ? JSON.stringify(text, null, 2) : String(text);
    navigator.clipboard.writeText(str);
    setCopied(true);
    setTimeout(() => setCopied(false), 1600);
  };

  return (
    <button
      type="button"
      onClick={handleCopy}
      title={copied ? 'Copied to clipboard!' : `Copy ${label || 'content'}`}
      style={{
        display: 'inline-flex', alignItems: 'center', gap: label ? 4 : 0,
        padding: label ? '3px 8px' : '4px 6px', borderRadius: 6,
        fontSize: 11, fontWeight: 500,
        backgroundColor: copied ? 'rgba(16,185,129,0.15)' : 'var(--bg-elevated)',
        color: copied ? '#10b981' : 'var(--text-secondary)',
        border: `1px solid ${copied ? 'rgba(16,185,129,0.3)' : 'var(--border-subtle)'}`,
        cursor: 'pointer', transition: 'all 0.15s ease',
      }}
    >
      {copied ? <Check size={size} /> : <Copy size={size} />}
      {label ? <span>{copied ? 'Copied' : label}</span> : null}
    </button>
  );
}

// ─── Log row in Table ────────────────────────────────────────────────────────
function LogRow({ log, onClick }) {
  const isError = (log.level || '').toLowerCase() === 'error' || log.status >= 400 || !!log.stack || !!log.error;
  const isDb = Boolean(log.model || log.operation || log.query);
  const isApi = Boolean(log.method || log.path || log.route || log.status);

  const ts = log.timestamp && isValid(new Date(log.timestamp))
    ? format(new Date(log.timestamp), 'hh:mm:ss a')
    : '—';

  const duration = log.duration_ms ?? log.latency ?? log.duration;
  const statusNum = log.status ?? log.statusCode;

  return (
    <div
      onClick={() => onClick(log)}
      style={{
        display: 'grid',
        gridTemplateColumns: '115px 70px 120px 75px 1fr 90px 130px',
        gap: '0 12px',
        padding: '10px 16px',
        borderBottom: '1px solid var(--border-subtle)',
        cursor: 'pointer',
        alignItems: 'center',
        transition: 'background-color 0.1s',
      }}
      onMouseEnter={e => (e.currentTarget.style.backgroundColor = 'var(--bg-hover)')}
      onMouseLeave={e => (e.currentTarget.style.backgroundColor = 'transparent')}
    >
      {/* 1. Timestamp */}
      <span style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: 11, color: 'var(--text-muted)' }}>
        {ts}
      </span>

      {/* 2. Level Badge */}
      <Badge value={log.level} />

      {/* 3. Service */}
      <span style={{
        fontFamily: 'JetBrains Mono, monospace', fontSize: 11,
        color: 'var(--text-secondary)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap'
      }}>
        {log.service || '—'}
      </span>

      {/* 4. Type / Status */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
        {isDb ? (
          <span style={{
            fontSize: 10, fontWeight: 700, padding: '2px 6px', borderRadius: 4,
            backgroundColor: 'rgba(139,92,246,0.15)', color: '#a78bfa', border: '1px solid rgba(139,92,246,0.3)'
          }}>
            DB
          </span>
        ) : isApi ? (
          <span style={{
            fontSize: 10, fontWeight: 700, padding: '2px 6px', borderRadius: 4,
            backgroundColor: 'rgba(59,130,246,0.15)', color: '#60a5fa', border: '1px solid rgba(59,130,246,0.3)'
          }}>
            API
          </span>
        ) : (
          <span style={{
            fontSize: 10, fontWeight: 600, padding: '2px 6px', borderRadius: 4,
            backgroundColor: 'var(--bg-elevated)', color: 'var(--text-muted)'
          }}>
            SYS
          </span>
        )}

        {statusNum && (
          <span style={{
            fontSize: 10, fontWeight: 700, fontFamily: 'monospace',
            color: statusNum >= 500 ? '#ef4444' : statusNum >= 400 ? '#f59e0b' : '#10b981'
          }}>
            {statusNum}
          </span>
        )}
      </div>

      {/* 5. Message / Target Path / Query */}
      <div style={{ minWidth: 0, overflow: 'hidden' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          {log.method && (
            <span style={{
              fontSize: 10, fontWeight: 700, fontFamily: 'monospace',
              color: log.method === 'GET' ? '#3b82f6' : log.method === 'POST' ? '#10b981' : log.method === 'DELETE' ? '#ef4444' : '#f59e0b'
            }}>
              {log.method}
            </span>
          )}

          {log.model && (
            <span style={{ fontSize: 11, fontWeight: 600, color: 'var(--accent)', fontFamily: 'monospace' }}>
              {log.model}.{log.operation || 'query'}
            </span>
          )}

          <span style={{
            fontSize: 12,
            color: isError ? '#fca5a5' : 'var(--text-primary)',
            overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap'
          }} title={log.message || log.path || log.query}>
            {log.path || log.message || log.query || (log.error ? String(log.error) : '—')}
          </span>
        </div>
      </div>

      {/* 6. Latency / Duration */}
      <div style={{ textAlign: 'center' }}>
        {duration != null ? (
          <span style={{
            fontFamily: 'JetBrains Mono, monospace', fontSize: 11,
            color: duration > 1000 ? '#ef4444' : duration > 300 ? '#f59e0b' : 'var(--text-muted)'
          }}>
            {typeof duration === 'number' ? `${duration.toFixed(1)} ms` : `${duration} ms`}
          </span>
        ) : (
          <span style={{ color: 'var(--text-muted)', fontSize: 11 }}>—</span>
        )}
      </div>

      {/* 7. Trace ID */}
      <span style={{
        fontFamily: 'JetBrains Mono, monospace', fontSize: 11,
        color: log.trace_id ? 'var(--accent)' : 'var(--text-muted)',
        overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap'
      }}>
        {log.trace_id || '—'}
      </span>
    </div>
  );
}

// ─── Helper function to format any text / object / Prisma error / JSON ────────
function prettifyText(text) {
  if (!text) return '';
  let str = typeof text === 'object' ? JSON.stringify(text, null, 2) : String(text);

  // 1. Unescape escaped newlines (\n -> real newlines)
  str = str.replace(/\\n/g, '\n').replace(/\\r/g, '');

  // 2. If it's valid JSON string, format with 2 spaces
  try {
    const parsed = JSON.parse(str);
    return JSON.stringify(parsed, null, 2);
  } catch {
    // Not pure JSON string
  }

  // 3. Format Prisma invocation objects like { where: ..., select: ... }
  if (str.includes('{') && (str.includes('invocation:') || str.includes('where:') || str.includes('select:'))) {
    let formatted = '';
    let indent = 0;
    let inQuotes = false;

    for (let i = 0; i < str.length; i++) {
      const char = str[i];
      if (char === '"' && str[i - 1] !== '\\') inQuotes = !inQuotes;

      if (!inQuotes) {
        if (char === '{' || char === '[') {
          indent += 2;
          formatted += char + '\n' + ' '.repeat(indent);
          continue;
        } else if (char === '}' || char === ']') {
          indent = Math.max(0, indent - 2);
          formatted += '\n' + ' '.repeat(indent) + char;
          continue;
        } else if (char === ',' && str[i + 1] === ' ') {
          formatted += ',\n' + ' '.repeat(indent);
          i++; // skip space
          continue;
        }
      }
      formatted += char;
    }
    return formatted.replace(/\n\s*\n/g, '\n');
  }

  return str;
}

// ─── Pretty Formatted Code Viewer with Toggle & Copy ─────────────────────────
function PrettifiedCodeBlock({ text, title, isError = false, defaultPretty = true }) {
  const [pretty, setPretty] = useState(defaultPretty);

  if (!text) return null;

  const rawText = typeof text === 'object' ? JSON.stringify(text, null, 2) : String(text);
  const formattedText = prettifyText(text);

  const displayText = pretty ? formattedText : rawText;
  const lines = displayText.split('\n');

  return (
    <div style={{
      borderRadius: 10,
      border: isError ? '1px solid rgba(239,68,68,0.3)' : '1px solid var(--border-subtle)',
      backgroundColor: isError ? 'rgba(239,68,68,0.04)' : 'var(--bg-elevated)',
      padding: '12px 14px', margin: '4px 0'
    }}>
      {/* Header Bar with Title, Prettify Toggle, and Copy Button */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8, flexWrap: 'wrap', gap: 6 }}>
        {title && (
          <span style={{ fontSize: 11, fontWeight: 700, color: isError ? '#f87171' : 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
            {title}
          </span>
        )}

        <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginLeft: 'auto' }}>
          <button
            type="button"
            onClick={() => setPretty(p => !p)}
            title={pretty ? 'Switch to Raw view' : 'Switch to Prettified view'}
            style={{
              display: 'inline-flex', alignItems: 'center', gap: 4,
              padding: '3px 9px', borderRadius: 6, fontSize: 11, fontWeight: 600,
              backgroundColor: pretty ? 'var(--accent-light)' : 'var(--bg-base)',
              color: pretty ? 'var(--accent)' : 'var(--text-secondary)',
              border: `1px solid ${pretty ? 'var(--accent)' : 'var(--border-subtle)'}`,
              cursor: 'pointer', transition: 'all 0.15s ease'
            }}
          >
            {pretty ? <Sparkles size={12} /> : <FileText size={12} />}
            <span>{pretty ? 'Pretty ON' : 'Pretty OFF'}</span>
          </button>

          <CopyButton text={displayText} label="Copy" />
        </div>
      </div>

      {/* Code Viewer Container */}
      <div style={{
        padding: '10px 14px', borderRadius: 8, overflowX: 'auto', overflowY: 'auto',
        backgroundColor: '#090d16', border: '1px solid rgba(255,255,255,0.06)',
        fontSize: 11, fontFamily: 'JetBrains Mono, monospace',
        maxHeight: 380, lineHeight: 1.65
      }}>
        {lines.map((line, idx) => {
          const isHeader = idx === 0 || line.includes('Error:') || line.includes('Exception:') || line.includes('Invalid `prisma');
          const isAtFrame = line.trim().startsWith('at ');
          const isArrow = line.includes('→') || line.includes('^') || line.includes('~~~~~~~~');

          return (
            <div key={idx} style={{
              display: 'flex', gap: 12,
              backgroundColor: isHeader ? 'rgba(239,68,68,0.12)' : 'transparent',
              padding: '2px 6px', borderRadius: 4,
              minWidth: 'fit-content'
            }}>
              {/* Line Number */}
              <span style={{
                color: '#475569', userSelect: 'none', width: 28, textAlign: 'right', flexShrink: 0, fontSize: 10, fontFamily: 'monospace'
              }}>
                {idx + 1}
              </span>

              {/* Line Content */}
              <span style={{
                color: isHeader ? '#fca5a5' : isArrow ? '#f59e0b' : isAtFrame ? '#60a5fa' : isError ? '#f87171' : '#e2e8f0',
                fontWeight: isHeader ? 700 : 400,
                whiteSpace: 'pre-wrap', wordBreak: 'break-all'
              }}>
                {line}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ─── Detail Modal ────────────────────────────────────────────────────────────
function LogDetailModal({ log, onClose }) {
  const [activeTab, setActiveTab] = useState('all');

  if (!log) return null;

  const isError = (log.level || '').toLowerCase() === 'error' || Boolean(log.stack) || Boolean(log.error) || (log.status >= 400);
  const isDb = Boolean(log.model || log.operation || log.query);
  const isApi = Boolean(log.method || log.path || log.route || log.status);

  const stackContent = log.stack ||
    (typeof log.error === 'object' && log.error?.stack ? log.error.stack : null) ||
    (typeof log.err === 'object' && log.err?.stack ? log.err.stack : null) ||
    log.error_stack ||
    log.exception ||
    null;

  const errorMessage = (typeof log.error === 'string' ? log.error : null) ||
    (typeof log.error === 'object' && log.error?.message ? log.error.message : null) ||
    (typeof log.err === 'object' && log.err?.message ? log.err.message : null) ||
    log.errorMessage ||
    (isError && log.message ? log.message : null);

  const logMessage = log.message || log.msg || (typeof log.error === 'string' ? log.error : null) || null;

  // Combine error message and stack trace if distinct
  const combinedErrorText = [
    (errorMessage && errorMessage !== logMessage) ? errorMessage : null,
    stackContent
  ].filter(Boolean).join('\n\n');

  return (
    <Modal
      isOpen
      onClose={onClose}
      title={`Log Entry — ${log.service || 'System'}`}
      maxWidth="max-w-3xl"
    >
      <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>

        {/* Meta overview bar */}
        <div style={{
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          padding: '10px 14px', borderRadius: 10,
          backgroundColor: 'var(--bg-elevated)', border: '1px solid var(--border-subtle)',
          flexWrap: 'wrap', gap: 8
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <Badge value={log.level} showDot />
            <span style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: 12, color: 'var(--text-secondary)' }}>
              {log.timestamp ? format(new Date(log.timestamp), 'dd MMM yyyy, hh:mm:ss.SSS a') : '—'}
            </span>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            {log.logid && <span style={{ fontSize: 11, fontFamily: 'monospace', color: 'var(--text-muted)' }}>ID: {log.logid}</span>}
          </div>
        </div>

        {/* Section Tabs */}
        <div style={{ display: 'flex', gap: 6, borderBottom: '1px solid var(--border-subtle)', paddingBottom: 8 }}>
          {[
            { id: 'all',   label: 'All Details', icon: Layers },
            ...(isApi ? [{ id: 'api',   label: 'HTTP / API',    icon: Globe }] : []),
            ...(isDb  ? [{ id: 'db',    label: 'DB / Query',    icon: Database }] : []),
            ...(isError ? [{ id: 'error', label: 'Error & Stack', icon: ShieldAlert }] : []),
            { id: 'raw',   label: 'Raw JSON',     icon: Code2 },
          ].map(t => {
            const Icon = t.icon;
            const active = activeTab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setActiveTab(t.id)}
                style={{
                  display: 'flex', alignItems: 'center', gap: 6,
                  padding: '6px 12px', borderRadius: 8,
                  fontSize: 12, fontWeight: active ? 600 : 500,
                  backgroundColor: active ? 'var(--accent-light)' : 'transparent',
                  color: active ? 'var(--accent)' : 'var(--text-secondary)',
                  border: active ? '1px solid var(--accent)' : '1px solid transparent',
                  cursor: 'pointer', transition: 'all 0.15s',
                }}
              >
                <Icon size={13} />
                <span>{t.label}</span>
              </button>
            );
          })}
        </div>

        {/* Tab Content */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14, maxHeight: '60vh', overflowY: 'auto', paddingRight: 4 }}>

          {/* 1. LOG MESSAGE */}
          {(activeTab === 'all' || activeTab === 'error') && logMessage && (
            <PrettifiedCodeBlock text={logMessage} title="💬 Log Message" isError={isError} defaultPretty={true} />
          )}

          {/* 2. ERROR DETAILS & STACK TRACE (IDE Code Container) */}
          {(activeTab === 'all' || activeTab === 'error') && isError && (
            combinedErrorText ? (
              <PrettifiedCodeBlock text={combinedErrorText} title="🚨 Error Details & Stack Trace" isError={true} defaultPretty={true} />
            ) : (
              <div style={{
                borderRadius: 10, border: '1px solid rgba(239,68,68,0.3)',
                backgroundColor: 'rgba(239,68,68,0.04)', padding: '12px 14px',
                fontSize: 12, color: 'var(--text-muted)', fontStyle: 'italic'
              }}>
                No additional stack trace captured for this error event.
              </div>
            )
          )}

          {/* 3. METADATA & ROUTING */}
          {(activeTab === 'all' || activeTab === 'api') && (
            <div style={{
              borderRadius: 10, border: '1px solid var(--border-subtle)',
              backgroundColor: 'var(--bg-elevated)', padding: '12px 14px'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 }}>
                <span style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
                  System Metadata
                </span>
                {log.logid && <CopyButton text={log.logid} />}
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))', gap: 10 }}>
                {log.logid && (
                  <div>
                    <span style={{ fontSize: 10, color: 'var(--text-muted)', textTransform: 'uppercase' }}>Log ID</span>
                    <p style={{ margin: '2px 0 0', fontSize: 12, fontFamily: 'monospace', color: 'var(--text-primary)', wordBreak: 'break-all' }}>{log.logid}</p>
                  </div>
                )}
                {log.trace_id && (
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                      <span style={{ fontSize: 10, color: 'var(--text-muted)', textTransform: 'uppercase' }}>Trace ID</span>
                      <CopyButton text={log.trace_id} size={11} />
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 2 }}>
                      <p style={{ margin: 0, fontSize: 12, fontFamily: 'monospace', color: 'var(--accent)', wordBreak: 'break-all' }}>{log.trace_id}</p>
                      <Link to={`/traces?id=${encodeURIComponent(log.trace_id)}`} title="Open in Traces" style={{ color: 'var(--accent)', display: 'flex' }}>
                        <ArrowUpRight size={13} />
                      </Link>
                    </div>
                  </div>
                )}
                {log.ip && (
                  <div>
                    <span style={{ fontSize: 10, color: 'var(--text-muted)', textTransform: 'uppercase' }}>Client IP</span>
                    <p style={{ margin: '2px 0 0', fontSize: 12, fontFamily: 'monospace', color: 'var(--text-primary)' }}>{log.ip}</p>
                  </div>
                )}
                {log.user_id && (
                  <div>
                    <span style={{ fontSize: 10, color: 'var(--text-muted)', textTransform: 'uppercase' }}>User ID</span>
                    <p style={{ margin: '2px 0 0', fontSize: 12, fontFamily: 'monospace', color: 'var(--text-primary)' }}>{log.user_id}</p>
                  </div>
                )}
                {(log.duration_ms != null || log.latency != null) && (
                  <div>
                    <span style={{ fontSize: 10, color: 'var(--text-muted)', textTransform: 'uppercase' }}>Duration</span>
                    <p style={{ margin: '2px 0 0', fontSize: 12, fontFamily: 'monospace', color: 'var(--text-primary)', fontWeight: 600 }}>
                      {log.duration_ms ?? log.latency} ms
                    </p>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* 4. HTTP & API REQUEST DETAILS */}
          {(activeTab === 'all' || activeTab === 'api') && isApi && (
            <div style={{
              borderRadius: 10, border: '1px solid var(--border-subtle)',
              backgroundColor: 'var(--bg-elevated)', padding: '12px 14px'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <Globe size={14} style={{ color: '#3b82f6' }} />
                  <span style={{ fontSize: 11, fontWeight: 700, color: '#60a5fa', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
                    HTTP API Request
                  </span>
                </div>
                {log.path && <CopyButton text={log.path} />}
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '8px 12px', borderRadius: 8, backgroundColor: 'var(--bg-base)', border: '1px solid var(--border-subtle)', marginBottom: 8 }}>
                {log.method && (
                  <span style={{
                    fontSize: 11, fontWeight: 800, padding: '2px 6px', borderRadius: 4,
                    backgroundColor: log.method === 'GET' ? 'rgba(59,130,246,0.2)' : log.method === 'POST' ? 'rgba(16,185,129,0.2)' : 'rgba(239,68,68,0.2)',
                    color: log.method === 'GET' ? '#60a5fa' : log.method === 'POST' ? '#34d399' : '#f87171',
                  }}>
                    {log.method}
                  </span>
                )}
                <span style={{ fontSize: 13, fontFamily: 'JetBrains Mono, monospace', color: 'var(--text-primary)', wordBreak: 'break-all' }}>
                  {log.path || log.route || '—'}
                </span>
                {(log.status || log.statusCode) && (
                  <span style={{
                    marginLeft: 'auto', fontSize: 12, fontWeight: 700, fontFamily: 'monospace',
                    padding: '2px 8px', borderRadius: 6,
                    backgroundColor: (log.status || log.statusCode) >= 400 ? 'rgba(239,68,68,0.2)' : 'rgba(16,185,129,0.2)',
                    color: (log.status || log.statusCode) >= 400 ? '#ef4444' : '#10b981'
                  }}>
                    Status {log.status || log.statusCode}
                  </span>
                )}
              </div>

              {log.params && (
                <div style={{ marginTop: 8 }}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 4 }}>
                    <span style={{ fontSize: 10, color: 'var(--text-muted)', textTransform: 'uppercase' }}>Request Params</span>
                    <CopyButton text={log.params} size={11} />
                  </div>
                  <pre style={{ margin: 0, padding: 8, borderRadius: 6, fontSize: 11, fontFamily: 'monospace', backgroundColor: 'var(--bg-base)', color: 'var(--text-secondary)', overflow: 'auto' }}>
                    {typeof log.params === 'object' ? JSON.stringify(log.params, null, 2) : String(log.params)}
                  </pre>
                </div>
              )}
            </div>
          )}

          {/* 5. DATABASE & PRISMA QUERY DETAILS */}
          {(activeTab === 'all' || activeTab === 'db') && isDb && (
            <div style={{
              borderRadius: 10, border: '1px solid rgba(139,92,246,0.25)',
              backgroundColor: 'var(--bg-elevated)', padding: '12px 14px'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <Database size={14} style={{ color: '#a78bfa' }} />
                  <span style={{ fontSize: 11, fontWeight: 700, color: '#c4b5fd', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
                    Database Query Execution
                  </span>
                </div>
                {(log.query || log.operation) && (
                  <CopyButton text={log.query || `${log.model}.${log.operation}`} />
                )}
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(140px, 1fr))', gap: 8, marginBottom: 8 }}>
                {log.model && (
                  <div>
                    <span style={{ fontSize: 10, color: 'var(--text-muted)', textTransform: 'uppercase' }}>Model</span>
                    <p style={{ margin: '2px 0 0', fontSize: 12, fontFamily: 'monospace', fontWeight: 600, color: 'var(--accent)' }}>{log.model}</p>
                  </div>
                )}
                {log.operation && (
                  <div>
                    <span style={{ fontSize: 10, color: 'var(--text-muted)', textTransform: 'uppercase' }}>Operation</span>
                    <p style={{ margin: '2px 0 0', fontSize: 12, fontFamily: 'monospace', fontWeight: 600, color: 'var(--text-primary)' }}>{log.operation}</p>
                  </div>
                )}
                {log.duration_ms != null && (
                  <div>
                    <span style={{ fontSize: 10, color: 'var(--text-muted)', textTransform: 'uppercase' }}>Query Time</span>
                    <p style={{ margin: '2px 0 0', fontSize: 12, fontFamily: 'monospace', fontWeight: 700, color: log.duration_ms > 200 ? '#f59e0b' : '#10b981' }}>
                      {log.duration_ms} ms {log.slow ? '⚠ Slow Query' : ''}
                    </p>
                  </div>
                )}
              </div>

              {log.query && (
                <div style={{ marginTop: 6 }}>
                  <span style={{ fontSize: 10, color: 'var(--text-muted)', textTransform: 'uppercase' }}>SQL / Prisma Query</span>
                  <pre style={{
                    margin: '4px 0 0', padding: 10, borderRadius: 6, fontSize: 11, fontFamily: 'JetBrains Mono, monospace',
                    backgroundColor: 'var(--bg-base)', color: '#e0e7ff', overflow: 'auto', maxHeight: 160, whiteSpace: 'pre-wrap'
                  }}>
                    {log.query}
                  </pre>
                </div>
              )}
            </div>
          )}

          {/* 6. RAW JSON */}
          {(activeTab === 'all' || activeTab === 'raw') && (
            <PrettifiedCodeBlock text={log} title="Raw JSON Payload" defaultPretty={true} />
          )}
        </div>
      </div>
    </Modal>
  );
}

// ─── Main LogExplorer Component ───────────────────────────────────────────────
export function LogExplorer() {
  const { buildUrl, services } = useConfig();
  const toast = useToast();

  const SERVICE_OPTIONS = [
    ...services.map(s => ({ value: s.id, label: s.label })),
  ];

  // ── Active applied filters ──────────────────────────────────────────────────
  const [serviceId,   setServiceId]   = useState(() => services[0]?.id || 'user');
  const [logFiles,    setLogFiles]    = useState([]);
  const [logFile,     setLogFile]     = useState('');
  const [level,       setLevel]       = useState('');
  const [search,      setSearch]      = useState('');
  const [traceId,     setTraceId]     = useState('');
  const [from,        setFrom]        = useState('');
  const [to,          setTo]          = useState('');
  const [limit,       setLimit]       = useState('500');
  const [offset,      setOffset]      = useState(0);

  // ── Filter Modal State ──────────────────────────────────────────────────────
  const [isFilterModalOpen, setIsFilterModalOpen] = useState(false);

  // Draft filter states inside modal
  const [draftServiceId, setDraftServiceId] = useState(serviceId);
  const [draftLevel,     setDraftLevel]     = useState(level);
  const [draftSearch,    setDraftSearch]    = useState(search);
  const [draftTraceId,   setDraftTraceId]   = useState(traceId);
  const [draftFrom,      setDraftFrom]      = useState(from);
  const [draftTo,        setDraftTo]        = useState(to);
  const [draftLimit,     setDraftLimit]     = useState(limit);

  // Sync draft state whenever modal opens
  const openFilterModal = () => {
    setDraftServiceId(serviceId);
    setDraftLevel(level);
    setDraftSearch(search);
    setDraftTraceId(traceId);
    setDraftFrom(from);
    setDraftTo(to);
    setDraftLimit(limit);
    setIsFilterModalOpen(true);
  };

  // ── Data states ─────────────────────────────────────────────────────────────
  const [logs,        setLogs]        = useState([]);
  const [total,       setTotal]       = useState(0);
  const [loading,     setLoading]     = useState(false);
  const [fileLoading, setFileLoading] = useState(false);
  const [error,       setError]       = useState(null);
  const [selected,    setSelected]    = useState(null);

  const svc = services.find(s => s.id === serviceId) || services[0];

  // ── Fetch file list ─────────────────────────────────────────────────────────
  const fetchFiles = useCallback(async () => {
    if (!svc) return;
    setFileLoading(true);
    setLogFile('');
    setLogFiles([]);
    setError(null);
    try {
      const url = buildUrl(serviceId, `${svc.logPath}/list`);
      const res = await fetch(url);
      if (res.ok) {
        const files = await res.json();
        setLogFiles(Array.isArray(files) ? files : []);
        if (files?.length > 0) setLogFile(files[0]);
      } else {
        const msg = `Log list failed: HTTP ${res.status}`;
        setError(msg);
        toast.error(msg, { duration: 5000 });
      }
    } catch (e) {
      const msg = `Cannot fetch log files: ${e.message}`;
      setError(msg);
      toast.error(msg, { duration: 5000 });
    } finally {
      setFileLoading(false);
    }
  }, [buildUrl, serviceId, svc]);

  useEffect(() => { fetchFiles(); }, [fetchFiles]);

  // ── Fetch logs ──────────────────────────────────────────────────────────────
  const fetchLogs = useCallback(async (off = offset) => {
    if (!logFile || !svc) return;
    setLoading(true);
    setError(null);
    try {
      const params = { level, search, trace_id: traceId, limit, offset: off };
      if (from) params.startDate = new Date(from).toISOString();
      if (to)   params.endDate   = new Date(to).toISOString();
      const url = buildUrl(serviceId, `${svc.logPath}/file/${encodeURIComponent(logFile)}/filtered`, params);
      const res = await fetch(url);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      setLogs(data.logs || []);
      setTotal(data.total || 0);
    } catch (e) {
      const msg = e.message;
      setError(msg);
      toast.error(msg, { duration: 6000 });
      setLogs([]);
    } finally {
      setLoading(false);
    }
  }, [buildUrl, serviceId, svc, logFile, level, search, traceId, limit, offset, from, to]);

  useEffect(() => { if (logFile) { setOffset(0); fetchLogs(0); } }, [logFile]);

  // ── Auto-refresh when live mode is enabled ──────────────────────────────────
  useAutoRefresh(() => {
    if (logFile && !loading) {
      fetchLogs(offset);
    }
  }, [logFile, offset, level, search, traceId, from, to, limit]);

  // ── Apply filters from Modal ────────────────────────────────────────────────
  const handleApplyFilters = () => {
    setServiceId(draftServiceId);
    setLevel(draftLevel);
    setSearch(draftSearch);
    setTraceId(draftTraceId);
    setFrom(draftFrom);
    setTo(draftTo);
    setLimit(draftLimit);
    setOffset(0);
    setIsFilterModalOpen(false);
  };

  // ── Reset / Clear All Filters ──────────────────────────────────────────────
  const handleClearAllFilters = () => {
    setDraftServiceId(services[0]?.id || 'user');
    setDraftLevel('');
    setDraftSearch('');
    setDraftTraceId('');
    setDraftFrom('');
    setDraftTo('');
    setDraftLimit('500');
  };

  const handleResetActiveFilters = () => {
    setLevel('');
    setSearch('');
    setTraceId('');
    setFrom('');
    setTo('');
    setLimit('500');
    setOffset(0);
  };

  // Count active applied filters
  const activeFiltersCount = (level ? 1 : 0) + (search ? 1 : 0) + (traceId ? 1 : 0) + (from || to ? 1 : 0);

  // Page helpers
  const pageSize   = parseInt(limit) || 500;
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const currentPage = Math.floor(offset / pageSize) + 1;

  const goToPage = (page) => {
    const newOffset = (page - 1) * pageSize;
    setOffset(newOffset);
    fetchLogs(newOffset);
    document.getElementById('log-table-body')?.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Level counts for mini stats
  const levelCounts = logs.reduce((acc, l) => {
    const lv = (l.level || 'unknown').toLowerCase();
    acc[lv] = (acc[lv] || 0) + 1;
    return acc;
  }, {});

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%', padding: 24, gap: 14, animation: 'fadeIn 0.3s ease-out' }}>

      {/* ── Header Bar ─────────────────────────────────────────────────────── */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 shrink-0">
        <div>
          <h2 style={{ color: 'var(--text-primary)', fontSize: 20, fontWeight: 700, margin: 0 }}>Log Explorer</h2>
          <p style={{ color: 'var(--text-muted)', fontSize: 13, marginTop: 4 }}>
            Query, filter, and inspect HTTP API, DB Queries, and Error logs across all microservices
          </p>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
          {/* Service Dropdown directly in header */}
          <div style={{ width: 160 }}>
            <Select
              id="header-log-service"
              value={serviceId}
              options={SERVICE_OPTIONS}
              onChange={e => { setServiceId(e.target.value); setOffset(0); }}
            />
          </div>

          {/* Log File Dropdown directly in header */}
          <div style={{ width: 200 }}>
            {fileLoading ? (
              <div style={{
                display: 'flex', alignItems: 'center', gap: 8,
                padding: '6px 12px', borderRadius: 8,
                border: '1px solid var(--border-subtle)', backgroundColor: 'var(--bg-elevated)', height: 38,
              }}>
                <Spinner size={12} />
                <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>Loading files…</span>
              </div>
            ) : (
              <Select
                id="header-log-file"
                value={logFile}
                options={logFiles.length
                  ? logFiles.map(f => ({ value: f, label: f }))
                  : [{ value: '', label: 'No log files' }]
                }
                onChange={e => { setLogFile(e.target.value); setOffset(0); }}
              />
            )}
          </div>

          {/* Website-style Filter Button right next to Refresh */}
          <button
            type="button"
            onClick={openFilterModal}
            style={{
              display: 'flex', alignItems: 'center', gap: 7,
              padding: '8px 16px', borderRadius: 9,
              border: activeFiltersCount > 0 ? '1px solid var(--accent)' : '1px solid var(--border-subtle)',
              backgroundColor: activeFiltersCount > 0 ? 'var(--accent-light)' : 'var(--bg-elevated)',
              color: activeFiltersCount > 0 ? 'var(--accent)' : 'var(--text-primary)',
              cursor: 'pointer', fontSize: 13, fontWeight: 600,
              transition: 'all 0.15s ease',
            }}
          >
            <SlidersHorizontal size={14} />
            <span>Filters</span>
            {activeFiltersCount > 0 && (
              <span style={{
                backgroundColor: 'var(--accent)', color: '#fff',
                fontSize: 10, fontWeight: 700, borderRadius: 20,
                padding: '1px 6px', marginLeft: 2
              }}>
                {activeFiltersCount}
              </span>
            )}
          </button>
        </div>
      </div>

      {/* ── Active Applied Filter Chips Bar ─────────────────────────────────── */}
      <div style={{
        display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap',
        padding: '8px 14px', borderRadius: 10,
        backgroundColor: 'var(--bg-surface)', border: '1px solid var(--border-subtle)',
        flexShrink: 0
      }}>
        <span style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.04em', display: 'flex', alignItems: 'center', gap: 4 }}>
          <Filter size={11} /> Applied Filters:
        </span>

        {/* Service chip */}
        {svc && (
          <span style={{
            display: 'inline-flex', alignItems: 'center', gap: 5,
            fontSize: 11, padding: '3px 10px', borderRadius: 20,
            backgroundColor: 'var(--accent-light)', color: 'var(--accent)', fontWeight: 600,
            border: '1px solid var(--border)'
          }}>
            <span>Service: {svc.label}</span>
          </span>
        )}

        {/* File chip */}
        {logFile && (
          <span style={{
            display: 'inline-flex', alignItems: 'center', gap: 5,
            fontSize: 11, padding: '3px 10px', borderRadius: 20,
            backgroundColor: 'var(--bg-elevated)', color: 'var(--text-secondary)',
            border: '1px solid var(--border-subtle)', fontFamily: 'monospace'
          }}>
            <span>📄 {logFile}</span>
          </span>
        )}

        {/* Level chip */}
        {level ? (
          <span style={{
            display: 'inline-flex', alignItems: 'center', gap: 5,
            fontSize: 11, padding: '3px 8px', borderRadius: 20,
            backgroundColor: 'rgba(59,130,246,0.15)', color: '#60a5fa', fontWeight: 600,
            border: '1px solid rgba(59,130,246,0.3)'
          }}>
            <span>Level: {level.toUpperCase()}</span>
            <X size={12} style={{ cursor: 'pointer' }} onClick={() => { setLevel(''); setOffset(0); }} />
          </span>
        ) : null}

        {/* Search chip */}
        {search ? (
          <span style={{
            display: 'inline-flex', alignItems: 'center', gap: 5,
            fontSize: 11, padding: '3px 8px', borderRadius: 20,
            backgroundColor: 'var(--bg-elevated)', color: 'var(--text-primary)', fontWeight: 500,
            border: '1px solid var(--border-subtle)'
          }}>
            <span>Search: "{search}"</span>
            <X size={12} style={{ cursor: 'pointer' }} onClick={() => { setSearch(''); setOffset(0); }} />
          </span>
        ) : null}

        {/* Trace chip */}
        {traceId ? (
          <span style={{
            display: 'inline-flex', alignItems: 'center', gap: 5,
            fontSize: 11, padding: '3px 8px', borderRadius: 20,
            backgroundColor: 'var(--bg-elevated)', color: 'var(--accent)', fontWeight: 500,
            border: '1px solid var(--border-subtle)', fontFamily: 'monospace'
          }}>
            <span>Trace: {traceId}</span>
            <X size={12} style={{ cursor: 'pointer' }} onClick={() => { setTraceId(''); setOffset(0); }} />
          </span>
        ) : null}

        {/* Date range chip */}
        {(from || to) ? (
          <span style={{
            display: 'inline-flex', alignItems: 'center', gap: 5,
            fontSize: 11, padding: '3px 8px', borderRadius: 20,
            backgroundColor: 'var(--bg-elevated)', color: 'var(--text-secondary)', fontWeight: 500,
            border: '1px solid var(--border-subtle)'
          }}>
            <span>📅 {from ? format(new Date(from), 'MMM d') : 'Start'} – {to ? format(new Date(to), 'MMM d') : 'Now'}</span>
            <X size={12} style={{ cursor: 'pointer' }} onClick={() => { setFrom(''); setTo(''); setOffset(0); }} />
          </span>
        ) : null}

        {/* Clear All button */}
        {activeFiltersCount > 0 && (
          <button
            type="button"
            onClick={handleResetActiveFilters}
            style={{
              display: 'inline-flex', alignItems: 'center', gap: 4,
              fontSize: 11, color: '#ef4444', backgroundColor: 'rgba(239,68,68,0.1)',
              border: '1px solid rgba(239,68,68,0.25)', padding: '2px 8px', borderRadius: 20,
              cursor: 'pointer', fontWeight: 600, marginLeft: 'auto'
            }}
          >
            <RotateCcw size={10} />
            <span>Clear All</span>
          </button>
        )}
      </div>

      {/* ── Error Notification Banner ──────────────────────────────────────── */}
      {error && (
        <div style={{
          display: 'flex', alignItems: 'flex-start', gap: 10,
          padding: '12px 16px', borderRadius: 10,
          backgroundColor: 'rgba(239,68,68,0.08)', border: '1px solid rgba(239,68,68,0.25)',
        }}>
          <AlertCircle size={14} style={{ color: '#ef4444', marginTop: 1, flexShrink: 0 }} />
          <p style={{ fontSize: 12, color: '#ef4444', margin: 0, wordBreak: 'break-all' }}>{error}</p>
        </div>
      )}

      {/* ── Stats bar + Pagination Controls + Refresh Button ──────────────── */}
      {(logs.length > 0 || total > 0) && (
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 10, flexShrink: 0 }}>

          {/* Level counts */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
            <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>
              <strong style={{ color: 'var(--text-primary)' }}>{total.toLocaleString()}</strong> records
              {totalPages > 1 && <span> — page <strong style={{ color: 'var(--text-primary)' }}>{currentPage}</strong> of {totalPages}</span>}
            </span>
            {Object.entries(levelCounts).map(([lv, cnt]) => (
              <span key={lv} style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                <Badge value={lv} />
                <span style={{ fontSize: 11, fontWeight: 600, color: 'var(--text-muted)' }}>{cnt}</span>
              </span>
            ))}
          </div>

          {/* Right side: Pagination & Refresh button */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
            {totalPages > 1 && (
              <div style={{ display: 'flex', alignItems: 'center', gap: 4, flexWrap: 'wrap' }}>
                <button
                  type="button"
                  onClick={() => goToPage(1)}
                  disabled={currentPage === 1 || loading}
                  style={{
                    padding: '5px 10px', borderRadius: 7, border: '1px solid var(--border-subtle)',
                    backgroundColor: 'var(--bg-elevated)', color: 'var(--text-secondary)',
                    cursor: currentPage === 1 ? 'not-allowed' : 'pointer',
                    opacity: currentPage === 1 ? 0.4 : 1, fontSize: 12,
                  }}
                >«</button>
                <button
                  type="button"
                  onClick={() => goToPage(currentPage - 1)}
                  disabled={currentPage === 1 || loading}
                  style={{
                    padding: '5px 10px', borderRadius: 7, border: '1px solid var(--border-subtle)',
                    backgroundColor: 'var(--bg-elevated)', color: 'var(--text-secondary)',
                    cursor: currentPage === 1 ? 'not-allowed' : 'pointer',
                    opacity: currentPage === 1 ? 0.4 : 1, fontSize: 12,
                  }}
                >‹ Prev</button>

                {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                  const start = Math.max(1, Math.min(currentPage - 2, totalPages - 4));
                  const page  = start + i;
                  if (page > totalPages) return null;
                  return (
                    <button
                      key={page}
                      type="button"
                      onClick={() => goToPage(page)}
                      disabled={loading}
                      style={{
                        padding: '5px 10px', borderRadius: 7, fontSize: 12, fontWeight: page === currentPage ? 700 : 400,
                        border: `1px solid ${page === currentPage ? 'var(--accent)' : 'var(--border-subtle)'}`,
                        backgroundColor: page === currentPage ? 'var(--accent)' : 'var(--bg-elevated)',
                        color: page === currentPage ? '#fff' : 'var(--text-secondary)',
                        cursor: 'pointer', minWidth: 34,
                      }}
                    >{page}</button>
                  );
                })}

                <button
                  type="button"
                  onClick={() => goToPage(currentPage + 1)}
                  disabled={currentPage === totalPages || loading}
                  style={{
                    padding: '5px 10px', borderRadius: 7, border: '1px solid var(--border-subtle)',
                    backgroundColor: 'var(--bg-elevated)', color: 'var(--text-secondary)',
                    cursor: currentPage === totalPages ? 'not-allowed' : 'pointer',
                    opacity: currentPage === totalPages ? 0.4 : 1, fontSize: 12,
                  }}
                >Next ›</button>
                <button
                  type="button"
                  onClick={() => goToPage(totalPages)}
                  disabled={currentPage === totalPages || loading}
                  style={{
                    padding: '5px 10px', borderRadius: 7, border: '1px solid var(--border-subtle)',
                    backgroundColor: 'var(--bg-elevated)', color: 'var(--text-secondary)',
                    cursor: currentPage === totalPages ? 'not-allowed' : 'pointer',
                    opacity: currentPage === totalPages ? 0.4 : 1, fontSize: 12,
                  }}
                >»</button>
              </div>
            )}

            {/* Refresh Button placed right on the stats line */}
            <button
              type="button"
              onClick={() => fetchLogs(offset)}
              style={{
                display: 'flex', alignItems: 'center', gap: 6,
                padding: '6px 14px', borderRadius: 8, border: 'none',
                backgroundColor: 'var(--accent)', color: '#fff',
                cursor: 'pointer', fontSize: 12, fontWeight: 600,
                boxShadow: '0 2px 10px var(--accent-glow)',
                transition: 'all 0.15s ease',
              }}
              id="log-explorer-stats-refresh"
            >
              <RefreshCw size={13} className={loading ? 'animate-spin' : ''} />
              Refresh
            </button>
          </div>
        </div>
      )}

      {/* ── Log Table (Horizontally Scrollable for Mobile) ──────────────────── */}
      <div style={{
        flex: 1, borderRadius: 14, border: '1px solid var(--border-subtle)',
        backgroundColor: 'var(--bg-surface)', overflowX: 'auto', overflowY: 'hidden',
        display: 'flex', flexDirection: 'column', minHeight: 0,
      }}>
        <div style={{ minWidth: 780, display: 'flex', flexDirection: 'column', height: '100%', flex: 1 }}>
          {/* Table header */}
          <div style={{
            display: 'grid',
            gridTemplateColumns: '115px 70px 120px 75px 1fr 90px 130px',
            gap: '0 12px',
            padding: '10px 16px',
            backgroundColor: 'var(--bg-elevated)',
            borderBottom: '1px solid var(--border-subtle)',
            flexShrink: 0,
          }}>
            {['Timestamp', 'Level', 'Service', 'Type', 'Request / Query / Message', 'Duration', 'Trace ID'].map(h => (
              <span key={h} style={{
                fontSize: 10, fontWeight: 700, color: 'var(--text-muted)',
                textTransform: 'uppercase', letterSpacing: '0.06em',
                textAlign: h === 'Duration' ? 'center' : 'left',
              }}>
                {h}
              </span>
            ))}
          </div>

          {/* Table Body */}
          <div style={{ flex: 1, overflowY: 'auto' }} id="log-table-body">
            {loading ? (
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: 200 }}>
                <Spinner size={28} />
              </div>
            ) : logs.length === 0 ? (
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: 200, gap: 10 }}>
                <FileText size={32} style={{ color: 'var(--text-muted)', opacity: 0.4 }} />
                <p style={{ fontSize: 13, color: 'var(--text-muted)', margin: 0 }}>
                  {logFile ? 'No logs match your filters' : 'Select a service and log file to begin'}
                </p>
              </div>
            ) : (
              logs.map((log, i) => (
                <LogRow key={log.logid || `${log.timestamp}-${i}`} log={log} onClick={setSelected} />
              ))
            )}
          </div>
        </div>
      </div>

      {/* ── Detail Modal ───────────────────────────────────────────────────── */}
      {selected && <LogDetailModal log={selected} onClose={() => setSelected(null)} />}

      {/* ── Website-style Filter Modal / Popup Drawer ──────────────────────── */}
      {isFilterModalOpen && (
        <Modal
          isOpen
          onClose={() => setIsFilterModalOpen(false)}
          title="Filter Logs & Queries"
          maxWidth="max-w-2xl"
        >
          <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
              {/* Service */}
              <Select
                id="modal-log-service"
                label="Target Service"
                value={draftServiceId}
                options={SERVICE_OPTIONS}
                onChange={e => setDraftServiceId(e.target.value)}
              />

              {/* Log Level */}
              <Select
                id="modal-log-level"
                label="Log Level"
                value={draftLevel}
                options={LEVEL_OPTIONS}
                onChange={e => setDraftLevel(e.target.value)}
              />

              {/* Search Message */}
              <Input
                id="modal-log-search"
                label="Search Message / Keyword"
                placeholder="Error message, path, query substring…"
                icon={Search}
                value={draftSearch}
                onChange={e => setDraftSearch(e.target.value)}
              />

              {/* Trace ID */}
              <Input
                id="modal-log-trace"
                label="Trace ID"
                placeholder="trc_17861..."
                value={draftTraceId}
                onChange={e => setDraftTraceId(e.target.value)}
              />

              {/* Row Limit */}
              <Select
                id="modal-log-limit"
                label="Max Rows per Page"
                value={draftLimit}
                options={LIMIT_OPTIONS}
                onChange={e => setDraftLimit(e.target.value)}
              />

              {/* Date Range */}
              <div style={{ gridColumn: 'span 2' }}>
                <label style={{ fontSize: 11, fontWeight: 600, color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 6, display: 'block' }}>
                  Date & Time Range
                </label>
                <DateRangePicker from={draftFrom} to={draftTo} onFromChange={setDraftFrom} onToChange={setDraftTo} />
              </div>
            </div>

            {/* Bottom Actions Bar */}
            <div style={{
              display: 'flex', alignItems: 'center', justifyContent: 'space-between',
              paddingTop: 14, borderTop: '1px solid var(--border-subtle)', marginTop: 6
            }}>
              <button
                type="button"
                onClick={handleClearAllFilters}
                style={{
                  display: 'flex', alignItems: 'center', gap: 6,
                  padding: '8px 16px', borderRadius: 8,
                  backgroundColor: 'var(--bg-elevated)', color: 'var(--text-secondary)',
                  border: '1px solid var(--border-subtle)', cursor: 'pointer',
                  fontSize: 12, fontWeight: 500,
                }}
              >
                <RotateCcw size={12} />
                <span>Reset to Defaults</span>
              </button>

              <div style={{ display: 'flex', gap: 10 }}>
                <button
                  type="button"
                  onClick={() => setIsFilterModalOpen(false)}
                  style={{
                    padding: '8px 16px', borderRadius: 8,
                    backgroundColor: 'transparent', color: 'var(--text-secondary)',
                    border: 'none', cursor: 'pointer', fontSize: 13, fontWeight: 500,
                  }}
                >
                  Cancel
                </button>

                <button
                  type="button"
                  onClick={handleApplyFilters}
                  style={{
                    display: 'flex', alignItems: 'center', gap: 6,
                    padding: '8px 22px', borderRadius: 8, border: 'none',
                    backgroundColor: 'var(--accent)', color: '#fff',
                    cursor: 'pointer', fontSize: 13, fontWeight: 600,
                    boxShadow: '0 2px 12px var(--accent-glow)',
                  }}
                >
                  <Filter size={13} />
                  <span>Apply Filters</span>
                </button>
              </div>
            </div>

          </div>
        </Modal>
      )}

    </div>
  );
}
