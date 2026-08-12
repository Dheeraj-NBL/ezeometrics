import React, { useEffect, useState, useCallback, useRef } from 'react';
import {
  Activity, AlertTriangle, CheckCircle, XCircle, Clock, Server,
  RefreshCw, ExternalLink, BookOpen, Wifi, WifiOff, Copy, Check,
  Zap, Layers, ShieldCheck, Cpu
} from 'lucide-react';
import { Card } from '../common/Card';
import { Badge } from '../common/Badge';
import { Spinner } from '../common/Spinner';
import { useConfig } from '../../context/ConfigContext';
import { useToast } from '../../context/ToastContext';
import { OBSERVABILITY_PATH } from '../../config/services';

// Service accent color map
const SERVICE_COLORS = {
  gateway:      { bg: 'rgba(99,102,241,0.12)', color: '#6366f1', border: 'rgba(99,102,241,0.25)' },
  users:        { bg: 'rgba(59,130,246,0.12)', color: '#3b82f6', border: 'rgba(59,130,246,0.25)' },
  user:         { bg: 'rgba(59,130,246,0.12)', color: '#3b82f6', border: 'rgba(59,130,246,0.25)' },
  orders:       { bg: 'rgba(16,185,129,0.12)', color: '#10b981', border: 'rgba(16,185,129,0.25)' },
  order:        { bg: 'rgba(16,185,129,0.12)', color: '#10b981', border: 'rgba(16,185,129,0.25)' },
  products:     { bg: 'rgba(6,182,212,0.12)',  color: '#06b6d4', border: 'rgba(6,182,212,0.25)' },
  product:      { bg: 'rgba(6,182,212,0.12)',  color: '#06b6d4', border: 'rgba(6,182,212,0.25)' },
  bulk:         { bg: 'rgba(139,92,246,0.12)', color: '#8b5cf6', border: 'rgba(139,92,246,0.25)' },
  loyalty:      { bg: 'rgba(236,72,153,0.12)', color: '#ec4899', border: 'rgba(236,72,153,0.25)' },
  notification: { bg: 'rgba(245,158,11,0.12)', color: '#f59e0b', border: 'rgba(245,158,11,0.25)' },
  report:       { bg: 'rgba(20,184,166,0.12)', color: '#14b8a6', border: 'rgba(20,184,166,0.25)' },
  setting:      { bg: 'rgba(100,116,139,0.12)',color: '#94a3b8', border: 'rgba(100,116,139,0.25)' },
  table:        { bg: 'rgba(168,85,247,0.12)', color: '#a855f7', border: 'rgba(168,85,247,0.25)' },
  audit:        { bg: 'rgba(249,115,22,0.12)', color: '#f97316', border: 'rgba(249,115,22,0.25)' },
};

// ─── Copy Button Helper ──────────────────────────────────────────────────────
function CopyButton({ text }) {
  const [copied, setCopied] = useState(false);
  const handleCopy = (e) => {
    e.stopPropagation();
    if (!text) return;
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  return (
    <button
      type="button"
      onClick={handleCopy}
      title={copied ? 'Copied!' : 'Copy URL'}
      style={{
        display: 'inline-flex', alignItems: 'center', gap: 4,
        padding: '3px 8px', borderRadius: 6, fontSize: 10, fontWeight: 600,
        backgroundColor: copied ? 'rgba(16,185,129,0.15)' : 'var(--bg-elevated)',
        color: copied ? '#10b981' : 'var(--text-secondary)',
        border: `1px solid ${copied ? 'rgba(16,185,129,0.3)' : 'var(--border-subtle)'}`,
        cursor: 'pointer', transition: 'all 0.15s', flexShrink: 0
      }}
    >
      {copied ? <Check size={11} /> : <Copy size={11} />}
      <span>{copied ? 'Copied' : 'Copy'}</span>
    </button>
  );
}

// ─── Health Card ──────────────────────────────────────────────────────────────
function HealthCard({ name, status }) {
  const s = status?.status;
  const color = s === 'HEALTHY' ? '#10b981' : s === 'IDLE' ? '#a78bfa' : s === 'DEGRADED' ? '#f59e0b' : '#ef4444';
  const Icon  = s === 'HEALTHY' ? CheckCircle : s === 'IDLE' ? Clock : s === 'DEGRADED' ? AlertTriangle : XCircle;

  return (
    <div style={{
      borderRadius: 12,
      border: `1px solid ${color}33`,
      padding: '14px 16px',
      backgroundColor: 'var(--bg-surface)',
      transition: 'transform 0.2s, box-shadow 0.2s',
      cursor: 'default',
    }}
      onMouseEnter={e => { e.currentTarget.style.transform = 'scale(1.02)'; e.currentTarget.style.boxShadow = `0 0 16px ${color}33`; }}
      onMouseLeave={e => { e.currentTarget.style.transform = 'scale(1)'; e.currentTarget.style.boxShadow = 'none'; }}
    >
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 }}>
        <span style={{
          fontSize: 11, fontWeight: 600, color: 'var(--text-secondary)',
          textTransform: 'uppercase', letterSpacing: '0.04em',
          maxWidth: 120, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
        }}>
          {name.replace(/-/g, ' ')}
        </span>
        <Icon size={14} style={{ color, flexShrink: 0 }} />
      </div>
      <div style={{
        display: 'inline-flex', alignItems: 'center', gap: 5,
        padding: '3px 10px', borderRadius: 20,
        backgroundColor: `${color}22`, border: `1px solid ${color}44`,
      }}>
        <div style={{ width: 6, height: 6, borderRadius: '50%', backgroundColor: color }} />
        <span style={{ fontSize: 11, fontWeight: 700, color }}>{s || 'UNKNOWN'}</span>
      </div>
      <div style={{ marginTop: 8, display: 'flex', alignItems: 'center', gap: 4, fontSize: 11, color: 'var(--text-muted)' }}>
        <Clock size={10} />
        <span>{status?.responseTimeMs != null ? `${Number(status.responseTimeMs).toFixed(1)} ms` : '— ms'}</span>
      </div>
    </div>
  );
}

// ─── Overview page ────────────────────────────────────────────────────────────
export function Overview() {
  const { buildRawUrl, services, baseUrl, urlMode } = useConfig();
  const toast = useToast();
  const [health,      setHealth]      = useState({});
  const [loading,     setLoading]     = useState(true);
  const [error,       setError]       = useState(null);
  const [lastUpdated, setLastUpdated] = useState(null);
  const abortRef = useRef(null);

  // ── Normalise status: UP/HEALTHY → HEALTHY, IDLE → IDLE, DEGRADED → DEGRADED, DOWN → DOWN ─
  function normaliseStatus(raw) {
    const s = (raw || '').toUpperCase();
    if (s === 'UP' || s === 'HEALTHY') return 'HEALTHY';
    if (s === 'IDLE')                  return 'IDLE';
    if (s === 'DEGRADED')              return 'DEGRADED';
    return 'DOWN';
  }

  // ── Normalise API response into { "service-name": {status, responseTimeMs} }
  function normalise(data) {
    const inner = data?.services != null ? data.services : data;

    if (Array.isArray(inner)) {
      const obj = {};
      inner.forEach((item, idx) => {
        const key = item?.name || item?.service || item?.id || `service-${idx}`;
        obj[key] = {
          status: normaliseStatus(item?.status),
          responseTimeMs: item?.responseTimeMs ?? item?.latencyMs ?? item?.avg_latency_ms ?? null,
          lastChecked: item?.lastChecked || item?.last_seen,
        };
      });
      return obj;
    }

    if (inner && typeof inner === 'object') {
      const obj = {};
      Object.entries(inner).forEach(([key, val]) => {
        if (!val || typeof val !== 'object') return;
        obj[key] = {
          ...val,
          status: normaliseStatus(val.status),
          responseTimeMs: val?.responseTimeMs ?? val?.latencyMs ?? val?.avg_latency_ms ?? null,
        };
      });
      return obj;
    }

    return {};
  }

  // ── Fetch health ────────────────────────────────────────────────────────────
  const fetchHealth = useCallback(async () => {
    if (abortRef.current) abortRef.current.abort();
    abortRef.current = new AbortController();

    setError(null);
    try {
      const res = await fetch(
        buildRawUrl(`${OBSERVABILITY_PATH}/health/services`),
        { signal: abortRef.current.signal }
      );
      if (res.ok) {
        const data = await res.json();
        setHealth(normalise(data));
        setLastUpdated(new Date());
      } else {
        const msg = `Health check failed: HTTP ${res.status}`;
        setError(msg);
        toast?.error(msg, { id: 'health-status-error' });
      }
    } catch (e) {
      if (e.name === 'AbortError') return;
      const msg = 'Cannot reach observability service. Check Base URL in Settings.';
      setError(msg);
      toast?.error(msg, { id: 'health-status-error' });
    } finally {
      setLoading(false);
    }
  }, [buildRawUrl]);

  useEffect(() => {
    fetchHealth();
    const interval = setInterval(fetchHealth, 10000);
    return () => {
      clearInterval(interval);
      abortRef.current?.abort();
    };
  }, [fetchHealth]);

  // ── Stats Calculation ────────────────────────────────────────────────────────
  const entries      = Object.entries(health);
  const totalMonitored = entries.length > 0 ? entries.length : services.length;
  const healthyCount = entries.filter(([, v]) => v?.status === 'HEALTHY').length;
  const idleCount    = entries.filter(([, v]) => v?.status === 'IDLE').length;
  const degradedCount= entries.filter(([, v]) => v?.status === 'DEGRADED').length;
  const downCount    = entries.filter(([, v]) => v?.status === 'DOWN').length;
  const avgPing      = entries.length > 0
    ? (entries.reduce((s, [, v]) => s + (Number(v?.responseTimeMs) || 0), 0) / entries.length).toFixed(1)
    : null;

  // ── Swagger URLs ──────────────────────────────────────────────────────────────
  const swaggerLinks = services
    .filter(svc => svc.label && svc.id !== 'api-gateway' && !svc.label.toLowerCase().includes('gateway'))
    .map(svc => {
      let url;
      try {
        if (urlMode === 'port') {
          const u = new URL(baseUrl);
          url = `${u.protocol}//${u.hostname}:${svc.port}/api-docs/`;
        } else {
          const prefix = svc.prefix ? `/${svc.prefix}` : '';
          url = `${baseUrl.replace(/\/$/, '')}${prefix}/api-docs/`;
        }
      } catch {
        url = `${baseUrl}/${svc.prefix || ''}/api-docs/`;
      }
      return { id: svc.id, label: svc.label, url };
    });

  return (
    <div className="p-6 space-y-6 animate-fade-in">

      {/* ── Header ─────────────────────────────────────────────────────────────── */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div>
          <h2 style={{ color: 'var(--text-primary)', fontSize: 20, fontWeight: 700, margin: 0 }}>System Overview</h2>
          <p style={{ color: 'var(--text-muted)', fontSize: 13, marginTop: 4 }}>
            Live health status, service registry, and API documentation links
          </p>
        </div>
        <button
          onClick={fetchHealth}
          style={{
            display: 'flex', alignItems: 'center', gap: 7,
            padding: '8px 16px', borderRadius: 9, border: 'none',
            backgroundColor: 'var(--accent)', color: '#fff',
            cursor: 'pointer', fontSize: 13, fontWeight: 600,
            boxShadow: '0 2px 12px var(--accent-glow)',
          }}
          id="overview-refresh"
        >
          <RefreshCw size={14} className={loading ? 'animate-spin' : ''} />
          Refresh
        </button>
      </div>

      {/* ── Error Banner ───────────────────────────────────────────────────────── */}
      {error && (
        <div style={{
          display: 'flex', alignItems: 'center', gap: 10,
          padding: '12px 16px', borderRadius: 10,
          backgroundColor: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.3)',
          color: '#ef4444', fontSize: 13,
        }}>
          <WifiOff size={16} />
          <span>{error}</span>
        </div>
      )}

      {/* ── Metric Summary Cards ────────────────────────────────────────────────── */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 16 }}>
        <Card>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <span style={{ fontSize: 12, color: 'var(--text-muted)', fontWeight: 600 }}>Healthy Services</span>
            <CheckCircle size={16} style={{ color: '#10b981' }} />
          </div>
          <div style={{ marginTop: 8 }}>
            {loading && entries.length === 0 ? (
              <div style={{ padding: '6px 0' }}><Spinner size={18} /></div>
            ) : (
              <p style={{ fontSize: 28, fontWeight: 800, color: 'var(--text-primary)', margin: 0 }}>
                {healthyCount}
              </p>
            )}
          </div>
          <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>of {totalMonitored} registered</span>
        </Card>

        <Card>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <span style={{ fontSize: 12, color: 'var(--text-muted)', fontWeight: 600 }}>Idle Services</span>
            <Clock size={16} style={{ color: '#a78bfa' }} />
          </div>
          <div style={{ marginTop: 8 }}>
            {loading && entries.length === 0 ? (
              <div style={{ padding: '6px 0' }}><Spinner size={18} /></div>
            ) : (
              <p style={{ fontSize: 28, fontWeight: 800, color: '#a78bfa', margin: 0 }}>
                {idleCount}
              </p>
            )}
          </div>
          <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>awaiting active traffic</span>
        </Card>

        <Card>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <span style={{ fontSize: 12, color: 'var(--text-muted)', fontWeight: 600 }}>Degraded / Warning</span>
            <AlertTriangle size={16} style={{ color: '#f59e0b' }} />
          </div>
          <div style={{ marginTop: 8 }}>
            {loading && entries.length === 0 ? (
              <div style={{ padding: '6px 0' }}><Spinner size={18} /></div>
            ) : (
              <p style={{ fontSize: 28, fontWeight: 800, color: degradedCount > 0 ? '#f59e0b' : 'var(--text-primary)', margin: 0 }}>
                {degradedCount}
              </p>
            )}
          </div>
          <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>partial degradation</span>
        </Card>

        <Card>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <span style={{ fontSize: 12, color: 'var(--text-muted)', fontWeight: 600 }}>Down Services</span>
            <XCircle size={16} style={{ color: '#ef4444' }} />
          </div>
          <div style={{ marginTop: 8 }}>
            {loading && entries.length === 0 ? (
              <div style={{ padding: '6px 0' }}><Spinner size={18} /></div>
            ) : (
              <p style={{ fontSize: 28, fontWeight: 800, color: downCount > 0 ? '#ef4444' : 'var(--text-primary)', margin: 0 }}>
                {downCount}
              </p>
            )}
          </div>
          <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>unreachable</span>
        </Card>

        <Card>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <span style={{ fontSize: 12, color: 'var(--text-muted)', fontWeight: 600 }}>Avg Response Time</span>
            <Activity size={16} style={{ color: 'var(--accent)' }} />
          </div>
          <div style={{ marginTop: 8 }}>
            {loading && entries.length === 0 ? (
              <div style={{ padding: '6px 0' }}><Spinner size={18} /></div>
            ) : (
              <p style={{ fontSize: 28, fontWeight: 800, color: 'var(--text-primary)', margin: 0 }}>
                {avgPing != null ? avgPing : '0.0'}
                <span style={{ fontSize: 13, fontWeight: 400, color: 'var(--text-muted)', marginLeft: 4 }}>ms</span>
              </p>
            )}
          </div>
          <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>health check latency</span>
        </Card>
      </div>

      {/* ── Services Live Health Grid ────────────────────────────────────────── */}
      <div>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
          <h3 style={{ fontSize: 15, fontWeight: 700, color: 'var(--text-primary)', margin: 0 }}>
            Microservices Health Status
          </h3>
          {lastUpdated && (
            <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>
              Auto-refreshes every 10s • Updated {lastUpdated.toLocaleTimeString()}
            </span>
          )}
        </div>

        {loading && entries.length === 0 ? (
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: 120 }}>
            <Spinner size={24} />
          </div>
        ) : entries.length === 0 ? (
          <div style={{
            padding: 24, borderRadius: 12, border: '1px solid var(--border-subtle)',
            backgroundColor: 'var(--bg-surface)', textAlign: 'center', color: 'var(--text-muted)', fontSize: 13,
          }}>
            No health data available. Ensure backend microservices are running.
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))', gap: 12 }}>
            {entries.map(([name, stat]) => (
              <HealthCard key={name} name={name} status={stat} />
            ))}
          </div>
        )}
      </div>

      {/* ── Registered Microservices & API Documentation Portal (REDESIGNED) ───── */}
      <div>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div style={{
              width: 36, height: 36, borderRadius: 10,
              backgroundColor: 'var(--accent-light)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
            }}>
              <Server size={18} style={{ color: 'var(--accent)' }} />
            </div>
            <div>
              <h3 style={{ fontSize: 16, fontWeight: 700, color: 'var(--text-primary)', margin: 0 }}>
                Registered Microservices & API Documentation
              </h3>
              <p style={{ fontSize: 12, color: 'var(--text-muted)', margin: '2px 0 0' }}>
                Gateway routed endpoints, service ports, and interactive Swagger OpenAPI specs
              </p>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <span style={{
              fontSize: 11, fontWeight: 600, color: 'var(--accent)',
              backgroundColor: 'var(--accent-light)', border: '1px solid var(--border)',
              padding: '4px 12px', borderRadius: 20
            }}>
              Mode: {urlMode === 'gateway' ? 'Gateway Prefix' : 'Direct Port'}
            </span>
            <span style={{
              fontSize: 11, fontWeight: 600, color: 'var(--text-secondary)',
              backgroundColor: 'var(--bg-elevated)', border: '1px solid var(--border-subtle)',
              padding: '4px 12px', borderRadius: 20
            }}>
              {services.length} Services
            </span>
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(340px, 1fr))', gap: 14 }}>
          {services.filter(s => s.label).map(svc => {
            let exampleUrl;
            try {
              if (urlMode === 'port') {
                const u = new URL(baseUrl);
                exampleUrl = `${u.protocol}//${u.hostname}:${svc.port}${svc.logPath}`;
              } else {
                const prefix = svc.prefix ? `/${svc.prefix}` : '';
                exampleUrl = `${baseUrl.replace(/\/$/, '')}${prefix}${svc.logPath}`;
              }
            } catch {
              exampleUrl = `${svc.prefix}${svc.logPath}`;
            }

            const isGateway = svc.id === 'api-gateway' || svc.id === 'gateway' || svc.label?.toLowerCase().includes('gateway');
            const colorTheme = SERVICE_COLORS[svc.id] || SERVICE_COLORS[svc.prefix] || { bg: 'var(--accent-light)', color: 'var(--accent)', border: 'var(--border)' };

            // Matching swagger link
            const matchSwagger = swaggerLinks.find(l =>
              l.id === svc.id ||
              l.label?.toLowerCase().includes(svc.id?.toLowerCase()) ||
              l.label?.toLowerCase().includes(svc.label?.toLowerCase().split(' ')[0])
            );

            return (
              <div
                key={svc.id}
                style={{
                  display: 'flex', flexDirection: 'column', gap: 12,
                  padding: '16px 18px', borderRadius: 14,
                  border: '1px solid var(--border-subtle)',
                  backgroundColor: 'var(--bg-surface)',
                  boxShadow: '0 2px 10px rgba(0,0,0,0.02)',
                  transition: 'all 0.2s ease',
                  position: 'relative', overflow: 'hidden'
                }}
                onMouseEnter={e => {
                  e.currentTarget.style.borderColor = colorTheme.color;
                  e.currentTarget.style.transform = 'translateY(-2px)';
                  e.currentTarget.style.boxShadow = `0 6px 20px -4px ${colorTheme.color}22`;
                }}
                onMouseLeave={e => {
                  e.currentTarget.style.borderColor = 'var(--border-subtle)';
                  e.currentTarget.style.transform = 'none';
                  e.currentTarget.style.boxShadow = '0 2px 10px rgba(0,0,0,0.02)';
                }}
              >
                {/* Top header bar */}
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <div style={{
                      width: 38, height: 38, borderRadius: 10, flexShrink: 0,
                      backgroundColor: colorTheme.bg, border: `1px solid ${colorTheme.border}`,
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                    }}>
                      <Server size={18} style={{ color: colorTheme.color }} />
                    </div>
                    <div>
                      <h4 style={{ fontSize: 14, fontWeight: 700, color: 'var(--text-primary)', margin: 0 }}>
                        {svc.label}
                      </h4>
                      <span style={{ fontSize: 11, color: 'var(--text-muted)', fontFamily: 'monospace' }}>
                        ID: {svc.id}
                      </span>
                    </div>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    <span style={{
                      fontSize: 11, color: colorTheme.color, fontFamily: 'JetBrains Mono, monospace', fontWeight: 700,
                      backgroundColor: colorTheme.bg, border: `1px solid ${colorTheme.border}`,
                      padding: '3px 10px', borderRadius: 20,
                    }}>
                      :{svc.port}
                    </span>
                  </div>
                </div>

                {/* Route URL Box */}
                <div style={{
                  display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8,
                  padding: '8px 12px', borderRadius: 8,
                  backgroundColor: 'var(--bg-elevated)', border: '1px solid var(--border-subtle)'
                }}>
                  <span style={{
                    fontSize: 11, fontFamily: 'JetBrains Mono, monospace',
                    color: 'var(--text-primary)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
                    flex: 1
                  }} title={exampleUrl}>
                    {exampleUrl}
                  </span>
                  <CopyButton text={exampleUrl} />
                </div>

                {/* Bottom Action Footer */}
                <div style={{
                  display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                  paddingTop: 6, borderTop: '1px solid var(--border-subtle)', marginTop: 2
                }}>
                  <span style={{ fontSize: 10, fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                    {isGateway ? 'Central Routing Gateway' : 'REST Microservice'}
                  </span>

                  {isGateway ? (
                    <span style={{
                      fontSize: 11, color: 'var(--text-muted)', fontStyle: 'italic',
                      backgroundColor: 'var(--bg-elevated)', padding: '3px 10px', borderRadius: 6
                    }}>
                      Gateway Router (No Swagger)
                    </span>
                  ) : matchSwagger ? (
                    <a
                      href={matchSwagger.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      style={{
                        display: 'inline-flex', alignItems: 'center', gap: 6,
                        fontSize: 11, fontWeight: 700, padding: '6px 14px', borderRadius: 8,
                        backgroundColor: 'rgba(59,130,246,0.15)', color: '#3b82f6',
                        border: '1px solid rgba(59,130,246,0.35)', textDecoration: 'none',
                        transition: 'all 0.15s ease', boxShadow: '0 2px 8px rgba(59,130,246,0.1)'
                      }}
                      onMouseEnter={e => { e.currentTarget.style.backgroundColor = '#3b82f6'; e.currentTarget.style.color = '#ffffff'; }}
                      onMouseLeave={e => { e.currentTarget.style.backgroundColor = 'rgba(59,130,246,0.15)'; e.currentTarget.style.color = '#3b82f6'; }}
                    >
                      <BookOpen size={13} />
                      <span>Open Swagger Spec</span>
                      <ExternalLink size={12} />
                    </a>
                  ) : (
                    <span style={{ fontSize: 11, color: 'var(--text-muted)', fontStyle: 'italic' }}>Swagger unavailable</span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
