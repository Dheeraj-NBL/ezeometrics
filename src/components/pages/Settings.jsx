import React, { useState, useMemo } from 'react';
import {
  Save, Eye, EyeOff, RotateCcw, Palette, Server, Key,
  Globe, Zap, Plus, Trash2, Pencil, Check, X, Info,
  ChevronRight, Network, Copy, ExternalLink, Download,
} from 'lucide-react';
import { useConfig } from '../../context/ConfigContext';
import { useTheme } from '../../context/ThemeContext';
import { DEFAULT_BASE_URL, DEFAULT_SECRET, SERVICES } from '../../config/services';
import { downloadConfigFile } from '../../config/storage';

// ─── Tab definitions ──────────────────────────────────────────────────────────
const TABS = [
  { id: 'connection', label: 'Connection',  icon: Network },
  { id: 'services',   label: 'Services',    icon: Server  },
  { id: 'appearance', label: 'Appearance',  icon: Palette },
];

// ─── Inline editable service row ─────────────────────────────────────────────
function ServiceRow({ svc, onSave, onDelete, isNew }) {
  const [editing, setEditing] = useState(isNew);
  const [draft, setDraft] = useState({ ...svc });

  const commit = () => { onSave(draft); setEditing(false); };
  const cancel = () => { if (isNew) onDelete(svc.id); else setEditing(false); setDraft({ ...svc }); };

  const field = (key, placeholder, w = '120px', type = 'text') => (
    <input
      type={type}
      value={draft[key] ?? ''}
      onChange={e => setDraft(d => ({ ...d, [key]: type === 'number' ? Number(e.target.value) : e.target.value }))}
      placeholder={placeholder}
      style={{
        width: w,
        backgroundColor: 'var(--bg-base)',
        color: 'var(--text-primary)',
        border: '1px solid var(--accent)',
        borderRadius: 6,
        padding: '4px 8px',
        fontSize: 12,
        fontFamily: 'JetBrains Mono, monospace',
        outline: 'none',
      }}
    />
  );

  return (
    <tr style={{ borderBottom: '1px solid var(--border-subtle)' }}>
      {/* Label */}
      <td style={{ padding: '10px 12px', color: 'var(--text-primary)', fontSize: 13 }}>
        {editing
          ? field('label', 'Service name', '150px')
          : <span style={{ fontWeight: 500 }}>{svc.label}</span>
        }
      </td>
      {/* Prefix */}
      <td style={{ padding: '10px 12px' }}>
        {editing
          ? field('prefix', 'users', '110px')
          : <code style={{ color: 'var(--accent)', fontSize: 12 }}>{svc.prefix || <span style={{ color: 'var(--text-muted)', fontStyle: 'italic' }}>—</span>}</code>
        }
      </td>
      {/* Log path */}
      <td style={{ padding: '10px 12px' }}>
        {editing
          ? field('logPath', '/logs', '120px')
          : <code style={{ color: 'var(--text-secondary)', fontSize: 12 }}>{svc.logPath}</code>
        }
      </td>
      {/* Port */}
      <td style={{ padding: '10px 12px' }}>
        {editing
          ? field('port', '9001', '75px', 'number')
          : <span style={{ color: 'var(--text-muted)', fontFamily: 'JetBrains Mono, monospace', fontSize: 12 }}>:{svc.port}</span>
        }
      </td>
      {/* Actions */}
      <td style={{ padding: '10px 12px', textAlign: 'right' }}>
        <div style={{ display: 'flex', gap: 6, justifyContent: 'flex-end' }}>
          {editing ? (
            <>
              <button onClick={commit} title="Save" style={btnStyle('#10b981')}><Check size={13} /></button>
              <button onClick={cancel} title="Cancel" style={btnStyle('#ef4444')}><X size={13} /></button>
            </>
          ) : (
            <>
              <button onClick={() => setEditing(true)} title="Edit" style={btnStyle('var(--accent)')}><Pencil size={13} /></button>
              <button onClick={() => onDelete(svc.id)} title="Delete" style={btnStyle('#ef4444')}><Trash2 size={13} /></button>
            </>
          )}
        </div>
      </td>
    </tr>
  );
}

function btnStyle(color) {
  return {
    display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
    width: 28, height: 28, borderRadius: 6, border: 'none', cursor: 'pointer',
    backgroundColor: `${color}22`, color: color, transition: 'all 0.15s',
  };
}

// ─── Main Settings page ───────────────────────────────────────────────────────
export function Settings() {
  const {
    baseUrl, secret, urlMode, services,
    saveBaseUrl, saveSecret, saveUrlMode, saveServices, resetServices,
    persistConfigToDisk,
  } = useConfig();
  const { theme, setTheme, themes } = useTheme();

  const [activeTab, setActiveTab]     = useState('connection');
  const [urlInput,  setUrlInput]      = useState(baseUrl);
  const [secretInput, setSecretInput] = useState(secret);
  const [modeInput, setModeInput]     = useState(urlMode);
  const [showSecret, setShowSecret]   = useState(false);
  const [saved, setSaved]             = useState(false);
  const [copied, setCopied]           = useState(null);

  // Local services draft (editable before save)
  const [localServices, setLocalServices] = useState(() => services.map(s => ({ ...s })));
  const [newCounter, setNewCounter]       = useState(0);

  // ── Service actions ──────────────────────────────────────────────────────────
  const handleUpdateService = (updatedSvc) => {
    setLocalServices(prev => prev.map(s => s.id === updatedSvc.id ? updatedSvc : s));
  };
  const handleDeleteService = (id) => {
    setLocalServices(prev => prev.filter(s => s.id !== id));
  };
  const handleAddService = () => {
    const id = `svc-${Date.now()}`;
    setLocalServices(prev => [...prev, { id, label: '', prefix: '', logPath: '/logs', port: 9000 }]);
    setNewCounter(c => c + 1);
  };
  const handleResetServices = () => {
    setLocalServices(SERVICES.map(s => ({ ...s })));
    resetServices();
  };

  // ── Save all & write to appConfig.json on disk ────────────────────────────────
  const handleSave = async () => {
    saveBaseUrl(urlInput);
    saveSecret(secretInput);
    saveUrlMode(modeInput);
    saveServices(localServices);
    await persistConfigToDisk({
      baseUrl: urlInput,
      secret: secretInput,
      urlMode: modeInput,
      services: localServices,
      theme,
    });
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  };

  const handleDownloadJson = () => {
    downloadConfigFile({
      baseUrl: urlInput,
      secret: secretInput,
      urlMode: modeInput,
      theme,
      services: localServices,
    });
  };

  // ── Live URL preview ─────────────────────────────────────────────────────────
  const previewUrl = useMemo(() => {
    const base = urlInput.replace(/\/$/, '') || 'https://172.16.0.61:9000';
    const exampleSvc = localServices.find(s => s.prefix) || localServices[0];
    if (!exampleSvc) return base;

    if (modeInput === 'port') {
      try {
        const u = new URL(base);
        return `${u.protocol}//${u.hostname}:${exampleSvc.port}${exampleSvc.logPath}`;
      } catch {
        return `${base}:${exampleSvc.port}${exampleSvc.logPath}`;
      }
    }
    const prefix = exampleSvc.prefix ? `/${exampleSvc.prefix}` : '';
    return `${base}${prefix}${exampleSvc.logPath}`;
  }, [urlInput, modeInput, localServices]);

  const copyToClipboard = (text, key) => {
    navigator.clipboard.writeText(text).then(() => {
      setCopied(key);
      setTimeout(() => setCopied(null), 1500);
    });
  };

  return (
    <div style={{ padding: '16px 20px', maxWidth: 900, width: '100%', margin: '0 auto', animation: 'fadeIn 0.3s ease-out' }}>
      {/* Header */}
      <div style={{ marginBottom: 20 }}>
        <h2 style={{ color: 'var(--text-primary)', fontSize: 20, fontWeight: 700, margin: 0 }}>Settings</h2>
        <p style={{ color: 'var(--text-muted)', fontSize: 13, marginTop: 4 }}>
          Configure connection, services, and appearance
        </p>
      </div>

      {/* Tab bar */}
      <div
        style={{
          display: 'flex', gap: 4, marginBottom: 20, flexWrap: 'wrap',
          backgroundColor: 'var(--bg-elevated)',
          borderRadius: 12, padding: 4,
          border: '1px solid var(--border-subtle)',
          width: 'fit-content', maxWidth: '100%',
        }}
      >
        {TABS.map(tab => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              style={{
                display: 'flex', alignItems: 'center', gap: 7,
                padding: '8px 16px', borderRadius: 9, border: 'none', cursor: 'pointer',
                fontSize: 13, fontWeight: active ? 600 : 400,
                backgroundColor: active ? 'var(--accent)' : 'transparent',
                color: active ? '#fff' : 'var(--text-secondary)',
                transition: 'all 0.2s',
                boxShadow: active ? '0 2px 12px var(--accent-glow)' : 'none',
              }}
            >
              <Icon size={14} />
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* ── CONNECTION TAB ────────────────────────────────────────────────────── */}
      {activeTab === 'connection' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>

          {/* Base URL card */}
          <section style={cardStyle}>
            <div style={cardHeader}>
              <Network size={15} style={{ color: 'var(--accent)' }} />
              <span style={cardTitle}>Base URL (API Gateway)</span>
            </div>

            <div style={{ position: 'relative' }}>
              <div style={{
                position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)',
                color: 'var(--text-muted)', pointerEvents: 'none',
              }}>
                <Server size={14} />
              </div>
              <input
                id="settings-base-url"
                value={urlInput}
                onChange={e => setUrlInput(e.target.value)}
                placeholder="https://172.16.0.61:9000  or  /api-gw"
                style={{
                  width: '100%', boxSizing: 'border-box',
                  paddingLeft: 36, paddingRight: 12, paddingTop: 10, paddingBottom: 10,
                  backgroundColor: 'var(--bg-elevated)',
                  color: 'var(--text-primary)',
                  border: '1px solid var(--border-subtle)',
                  borderRadius: 10, fontSize: 13, outline: 'none',
                  fontFamily: 'JetBrains Mono, monospace',
                  transition: 'border-color 0.2s',
                }}
                onFocus={e => (e.target.style.borderColor = 'var(--accent)')}
                onBlur={e  => (e.target.style.borderColor = 'var(--border-subtle)')}
              />
            </div>

            <p style={{ fontSize: 12, color: 'var(--text-muted)', margin: '6px 0 0' }}>
              Use <code style={{ color: 'var(--accent)', fontFamily: 'JetBrains Mono, monospace' }}>/api-gw</code> to route through Vite proxy (avoids self-signed cert). Use full URL if your browser trusts the cert.
            </p>
          </section>

          {/* URL Mode toggle card */}
          <section style={cardStyle}>
            <div style={cardHeader}>
              <Zap size={15} style={{ color: 'var(--accent)' }} />
              <span style={cardTitle}>URL Mode</span>
            </div>
            <p style={{ fontSize: 12, color: 'var(--text-muted)', margin: '0 0 14px' }}>
              Choose how service URLs are built from the base address.
            </p>

            <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>

              {[
                {
                  id: 'gateway',
                  title: 'Gateway Mode',
                  icon: Globe,
                  desc: 'Single URL, service routed by path prefix',
                  example: `${urlInput.replace(/\/$/, '') || 'https://host:9000'}/users/logs`,
                },
                {
                  id: 'port',
                  title: 'Direct / Port Mode',
                  icon: Network,
                  desc: 'Each service on its own port',
                  example: (() => {
                    try {
                      const u = new URL(urlInput);
                      return `${u.protocol}//${u.hostname}:9001/logs`;
                    } catch { return `host:9001/logs`; }
                  })(),
                },
              ].map(opt => {
                const Icon = opt.icon;
                const active = modeInput === opt.id;
                return (
                  <button
                    key={opt.id}
                    onClick={() => setModeInput(opt.id)}
                    style={{
                      flex: 1, textAlign: 'left', cursor: 'pointer',
                      padding: '14px 16px', borderRadius: 12,
                      border: `2px solid ${active ? 'var(--accent)' : 'var(--border-subtle)'}`,
                      backgroundColor: active ? 'var(--accent-light)' : 'var(--bg-elevated)',
                      transition: 'all 0.2s',
                      boxShadow: active ? '0 0 0 3px var(--accent-glow)' : 'none',
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6 }}>
                      <Icon size={15} style={{ color: active ? 'var(--accent)' : 'var(--text-secondary)' }} />
                      <span style={{ fontWeight: 600, fontSize: 13, color: active ? 'var(--accent)' : 'var(--text-primary)' }}>
                        {opt.title}
                      </span>
                      {active && (
                        <span style={{
                          marginLeft: 'auto', fontSize: 10, fontWeight: 700,
                          backgroundColor: 'var(--accent)', color: '#fff',
                          padding: '2px 8px', borderRadius: 20,
                        }}>ACTIVE</span>
                      )}
                    </div>
                    <p style={{ fontSize: 12, color: 'var(--text-muted)', margin: '0 0 8px' }}>{opt.desc}</p>
                    <code style={{
                      fontSize: 11, color: active ? 'var(--accent)' : 'var(--text-muted)',
                      fontFamily: 'JetBrains Mono, monospace',
                      wordBreak: 'break-all',
                    }}>{opt.example}</code>
                  </button>
                );
              })}
            </div>

            {/* Live preview */}
            <div style={{
              marginTop: 16, borderRadius: 10, padding: '12px 16px',
              backgroundColor: 'var(--bg-base)', border: '1px solid var(--border-subtle)',
            }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 4 }}>
                <span style={{ fontSize: 11, fontWeight: 600, color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
                  Live Preview
                </span>
                <div style={{ display: 'flex', gap: 6 }}>
                  <button
                    onClick={() => copyToClipboard(previewUrl, 'preview')}
                    title="Copy URL"
                    style={{ ...btnStyle(copied === 'preview' ? '#10b981' : 'var(--text-muted)'), width: 24, height: 24 }}
                  >
                    {copied === 'preview' ? <Check size={11} /> : <Copy size={11} />}
                  </button>
                </div>
              </div>
              <code style={{
                fontSize: 12, color: 'var(--accent)',
                fontFamily: 'JetBrains Mono, monospace',
                wordBreak: 'break-all', lineHeight: 1.6,
              }}>
                {previewUrl}
              </code>
            </div>
          </section>

          {/* Secret key card */}
          <section style={cardStyle}>
            <div style={cardHeader}>
              <Key size={15} style={{ color: 'var(--accent)' }} />
              <span style={cardTitle}>Authentication</span>
            </div>
            <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
              <Key size={13} style={{ position: 'absolute', left: 12, color: 'var(--text-muted)', pointerEvents: 'none' }} />
              <input
                id="settings-secret"
                type={showSecret ? 'text' : 'password'}
                value={secretInput}
                onChange={e => setSecretInput(e.target.value)}
                placeholder="captainamerica"
                style={{
                  width: '100%', boxSizing: 'border-box',
                  paddingLeft: 36, paddingRight: 44, paddingTop: 10, paddingBottom: 10,
                  backgroundColor: 'var(--bg-elevated)',
                  color: 'var(--text-primary)',
                  border: '1px solid var(--border-subtle)',
                  borderRadius: 10, fontSize: 13, outline: 'none',
                  fontFamily: 'JetBrains Mono, monospace',
                  transition: 'border-color 0.2s',
                }}
                onFocus={e => (e.target.style.borderColor = 'var(--accent)')}
                onBlur={e  => (e.target.style.borderColor = 'var(--border-subtle)')}
              />
              <button
                type="button"
                onClick={() => setShowSecret(s => !s)}
                style={{
                  position: 'absolute', right: 10,
                  background: 'none', border: 'none', cursor: 'pointer',
                  color: 'var(--text-muted)', padding: 4, borderRadius: 4,
                }}
              >
                {showSecret ? <EyeOff size={14} /> : <Eye size={14} />}
              </button>
            </div>
            <p style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 6 }}>
              Appended as <code style={{ fontFamily: 'JetBrains Mono, monospace' }}>?secret=…</code> on every request.
            </p>
          </section>
        </div>
      )}

      {/* ── SERVICES TAB ──────────────────────────────────────────────────────── */}
      {activeTab === 'services' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {/* Info banner */}
          <div style={{
            display: 'flex', alignItems: 'flex-start', gap: 10,
            backgroundColor: 'var(--accent-light)', border: '1px solid var(--accent)',
            borderRadius: 10, padding: '10px 14px',
          }}>
            <Info size={14} style={{ color: 'var(--accent)', flexShrink: 0, marginTop: 1 }} />
            <p style={{ fontSize: 12, color: 'var(--text-primary)', margin: 0, lineHeight: 1.6 }}>
              <strong>Gateway mode</strong>: URL = <code style={{ fontFamily: 'monospace', color: 'var(--accent)' }}>baseUrl/<em>prefix</em>/logPath</code>
              &nbsp;&nbsp;|&nbsp;&nbsp;
              <strong>Port mode</strong>: URL = <code style={{ fontFamily: 'monospace', color: 'var(--accent)' }}>ip:<em>port</em>/logPath</code>.
              Changes save when you click <strong>Save Settings</strong>.
            </p>
          </div>

          {/* Table card */}
          <section style={{ ...cardStyle, padding: 0, overflow: 'hidden' }}>
            {/* Table header row */}
            <div style={{
              display: 'flex', alignItems: 'center', justifyContent: 'space-between',
              padding: '14px 16px', borderBottom: '1px solid var(--border-subtle)',
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <Server size={14} style={{ color: 'var(--accent)' }} />
                <span style={{ fontWeight: 600, fontSize: 13, color: 'var(--text-primary)' }}>
                  Microservices ({localServices.length})
                </span>
              </div>
              <div style={{ display: 'flex', gap: 8 }}>
                <button
                  onClick={handleResetServices}
                  style={{
                    display: 'flex', alignItems: 'center', gap: 6,
                    padding: '6px 12px', borderRadius: 8, border: '1px solid var(--border-subtle)',
                    backgroundColor: 'var(--bg-elevated)', color: 'var(--text-secondary)',
                    cursor: 'pointer', fontSize: 12, fontWeight: 500,
                  }}
                >
                  <RotateCcw size={12} /> Reset to Defaults
                </button>
                <button
                  onClick={handleAddService}
                  style={{
                    display: 'flex', alignItems: 'center', gap: 6,
                    padding: '6px 12px', borderRadius: 8, border: 'none',
                    backgroundColor: 'var(--accent)', color: '#fff',
                    cursor: 'pointer', fontSize: 12, fontWeight: 600,
                    boxShadow: '0 2px 10px var(--accent-glow)',
                  }}
                >
                  <Plus size={13} /> Add Service
                </button>
              </div>
            </div>

            {/* Table */}
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                <thead>
                  <tr style={{ backgroundColor: 'var(--bg-elevated)' }}>
                    {['Service Name', 'Prefix (Gateway)', 'Log Path', 'Port (Direct)', 'Actions'].map((h, i) => (
                      <th key={h} style={{
                        padding: '9px 12px', textAlign: i === 4 ? 'right' : 'left',
                        fontSize: 11, fontWeight: 600, color: 'var(--text-muted)',
                        textTransform: 'uppercase', letterSpacing: '0.06em',
                        borderBottom: '1px solid var(--border-subtle)',
                        whiteSpace: 'nowrap',
                      }}>
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {localServices.map((svc, idx) => (
                    <ServiceRow
                      key={svc.id}
                      svc={svc}
                      onSave={handleUpdateService}
                      onDelete={handleDeleteService}
                      isNew={svc.id.startsWith('svc-') && !svc.label}
                    />
                  ))}
                  {localServices.length === 0 && (
                    <tr>
                      <td colSpan={5} style={{ padding: 32, textAlign: 'center', color: 'var(--text-muted)', fontSize: 13 }}>
                        No services defined. Click <strong style={{ color: 'var(--accent)' }}>+ Add Service</strong> to add one.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            {/* URL examples per service */}
            <div style={{ padding: '14px 16px', borderTop: '1px solid var(--border-subtle)', backgroundColor: 'var(--bg-base)' }}>
              <p style={{ fontSize: 11, fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 10 }}>
                URL Examples ({modeInput === 'gateway' ? 'Gateway' : 'Direct/Port'} Mode)
              </p>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 4, maxHeight: 160, overflowY: 'auto' }}>
                {localServices.filter(s => s.label).map(svc => {
                  let url;
                  const base = urlInput.replace(/\/$/, '') || 'https://host:9000';
                  if (modeInput === 'port') {
                    try {
                      const u = new URL(base);
                      url = `${u.protocol}//${u.hostname}:${svc.port}${svc.logPath}`;
                    } catch { url = `${base}:${svc.port}${svc.logPath}`; }
                  } else {
                    const prefix = svc.prefix ? `/${svc.prefix}` : '';
                    url = `${base}${prefix}${svc.logPath}`;
                  }
                  return (
                    <div key={svc.id} style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <span style={{ fontSize: 11, color: 'var(--text-secondary)', minWidth: 120, flexShrink: 0 }}>
                        {svc.label}
                      </span>
                      <code style={{ fontSize: 11, color: 'var(--accent)', fontFamily: 'JetBrains Mono, monospace', flex: 1, wordBreak: 'break-all' }}>
                        {url}
                      </code>
                      <button
                        onClick={() => copyToClipboard(url, svc.id)}
                        style={{ ...btnStyle(copied === svc.id ? '#10b981' : 'var(--text-muted)'), width: 22, height: 22, flexShrink: 0 }}
                      >
                        {copied === svc.id ? <Check size={10} /> : <Copy size={10} />}
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          </section>
        </div>
      )}

      {/* ── APPEARANCE TAB ────────────────────────────────────────────────────── */}
      {activeTab === 'appearance' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          <section style={cardStyle}>
            <div style={cardHeader}>
              <Palette size={15} style={{ color: 'var(--accent)' }} />
              <span style={cardTitle}>Color Theme</span>
            </div>
            <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap' }}>
              {themes.map(t => {
                const active = theme === t.id;
                return (
                  <button
                    key={t.id}
                    onClick={() => setTheme(t.id)}
                    style={{
                      flex: 1, minWidth: 140, cursor: 'pointer',
                      padding: '16px', borderRadius: 14, border: 'none',
                      backgroundColor: active ? 'var(--accent-light)' : 'var(--bg-elevated)',
                      border: `2px solid ${active ? 'var(--accent)' : 'var(--border-subtle)'}`,
                      transition: 'all 0.2s',
                      boxShadow: active ? '0 0 0 3px var(--accent-glow)' : 'none',
                      display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10,
                    }}
                  >
                    <div
                      style={{
                        width: 44, height: 44, borderRadius: '50%',
                        backgroundColor: t.accent,
                        boxShadow: `0 0 20px ${t.accent}88`,
                        transform: active ? 'scale(1.15)' : 'scale(1)',
                        transition: 'transform 0.2s',
                      }}
                    />
                    <span style={{ fontSize: 13, fontWeight: active ? 600 : 400, color: active ? 'var(--accent)' : 'var(--text-secondary)' }}>
                      {t.label}
                    </span>
                    {active && (
                      <span style={{
                        fontSize: 10, fontWeight: 700, padding: '2px 10px', borderRadius: 20,
                        backgroundColor: 'var(--accent)', color: '#fff',
                      }}>ACTIVE</span>
                    )}
                  </button>
                );
              })}
            </div>
          </section>
        </div>
      )}

      {/* ── Action bar (always visible) ───────────────────────────────────────── */}
      <div style={{ marginTop: 28, display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
        <button
          id="settings-save"
          onClick={handleSave}
          style={{
            display: 'flex', alignItems: 'center', gap: 8,
            padding: '10px 22px', borderRadius: 10, border: 'none', cursor: 'pointer',
            backgroundColor: saved ? '#10b981' : 'var(--accent)',
            color: '#fff', fontSize: 13, fontWeight: 600,
            transition: 'all 0.25s',
            boxShadow: `0 4px 16px ${saved ? 'rgba(16,185,129,0.4)' : 'var(--accent-glow)'}`,
          }}
        >
          {saved ? <Check size={15} /> : <Save size={15} />}
          {saved ? 'Saved to appConfig.json!' : 'Save & Update JSON'}
        </button>

        <button
          id="settings-export-json"
          onClick={handleDownloadJson}
          style={{
            display: 'flex', alignItems: 'center', gap: 8,
            padding: '10px 16px', borderRadius: 10, border: '1px solid var(--border-subtle)',
            backgroundColor: 'var(--bg-elevated)', color: 'var(--text-primary)',
            cursor: 'pointer', fontSize: 13, fontWeight: 500, transition: 'all 0.2s',
          }}
          title="Download appConfig.json"
        >
          <Download size={14} style={{ color: '#10b981' }} /> Export JSON
        </button>
        <button
          id="settings-reset"
          onClick={() => {
            setUrlInput(DEFAULT_BASE_URL);
            setSecretInput(DEFAULT_SECRET);
            setModeInput('gateway');
          }}
          style={{
            display: 'flex', alignItems: 'center', gap: 8,
            padding: '10px 16px', borderRadius: 10, border: '1px solid var(--border-subtle)',
            backgroundColor: 'var(--bg-elevated)', color: 'var(--text-secondary)',
            cursor: 'pointer', fontSize: 13, fontWeight: 500, transition: 'all 0.2s',
          }}
        >
          <RotateCcw size={13} /> Reset Connection
        </button>
        {saved && (
          <span style={{ fontSize: 12, color: '#10b981', animation: 'fadeIn 0.2s ease-out' }}>
            ✓ All settings applied
          </span>
        )}
      </div>
    </div>
  );
}

// ─── Shared styles ────────────────────────────────────────────────────────────
const cardStyle = {
  borderRadius: 14,
  border: '1px solid var(--border-subtle)',
  padding: '18px 20px',
  backgroundColor: 'var(--bg-surface)',
  display: 'flex',
  flexDirection: 'column',
  gap: 12,
};

const cardHeader = {
  display: 'flex', alignItems: 'center', gap: 8, marginBottom: 2,
};

const cardTitle = {
  fontSize: 14, fontWeight: 600, color: 'var(--text-primary)',
};
