import React, { useState } from 'react';
import { Menu, Palette, Radio, RadioTower, Server, ChevronDown } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useTheme } from '../../context/ThemeContext';
import { useRefresh } from '../../context/RefreshContext';
import { useSession } from '../../context/SessionContext';
import { Select } from './Select';

export function TopBar({ onToggleSidebar, title }) {
  const navigate = useNavigate();
  const { theme, setTheme, themes } = useTheme();
  const { refreshInterval, setRefreshInterval, isLiveMode, toggleLiveMode, refreshOptions } = useRefresh();
  const { sessions, activeSessionId, switchSession } = useSession();
  const [showSessionDropdown, setShowSessionDropdown] = useState(false);

  const activeSession = sessions.find(s => s.id === activeSessionId);

  const handleSessionSwitch = (sessionId) => {
    switchSession(sessionId);
    setShowSessionDropdown(false);
  };

  return (
    <header
      className="flex items-center justify-between px-5 py-3 border-b"
      style={{
        backgroundColor: 'var(--bg-surface)',
        borderColor: 'var(--border-subtle)',
        height: '56px',
      }}
    >
      {/* Left: hamburger + page title */}
      <div className="flex items-center gap-3">
        <button
          onClick={onToggleSidebar}
          className="p-1.5 rounded-lg transition-colors hover:opacity-80"
          style={{ color: 'var(--text-secondary)', backgroundColor: 'var(--bg-elevated)' }}
          title="Toggle sidebar"
          id="topbar-toggle-sidebar"
        >
          <Menu size={16} />
        </button>
        {title && (
          <h1 className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>
            {title}
          </h1>
        )}
      </div>

      {/* Right: Session switcher, Live toggle, refresh interval, theme switcher */}
      <div className="flex items-center gap-3">
        {/* Session Switcher */}
        {sessions.length > 1 && (
          <div style={{ position: 'relative' }}>
            <button
              onClick={() => setShowSessionDropdown(!showSessionDropdown)}
              title="Switch server session"
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 6,
                padding: '6px 12px',
                borderRadius: 8,
                fontSize: 12,
                fontWeight: 600,
                border: '1px solid var(--border-subtle)',
                backgroundColor: 'var(--bg-elevated)',
                color: 'var(--text-primary)',
                cursor: 'pointer',
                transition: 'all 0.2s ease',
              }}
            >
              <Server size={14} />
              <span style={{ maxWidth: 120, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                {activeSession?.name || 'Server'}
              </span>
              <ChevronDown size={12} style={{ opacity: 0.6 }} />
            </button>

            {/* Dropdown */}
            {showSessionDropdown && (
              <>
                <div
                  style={{
                    position: 'fixed',
                    inset: 0,
                    zIndex: 40,
                  }}
                  onClick={() => setShowSessionDropdown(false)}
                />
                <div style={{
                  position: 'absolute',
                  top: 'calc(100% + 8px)',
                  right: 0,
                  minWidth: 220,
                  maxWidth: 320,
                  backgroundColor: 'var(--bg-elevated)',
                  border: '1px solid var(--border-subtle)',
                  borderRadius: 10,
                  boxShadow: '0 10px 40px rgba(0,0,0,0.3)',
                  zIndex: 50,
                  overflow: 'hidden',
                }}>
                  <div style={{
                    padding: '8px 12px',
                    borderBottom: '1px solid var(--border-subtle)',
                    fontSize: 11,
                    fontWeight: 700,
                    color: 'var(--text-muted)',
                    textTransform: 'uppercase',
                    letterSpacing: '0.05em',
                  }}>
                    Switch Server
                  </div>

                  {sessions.map(session => (
                    <button
                      key={session.id}
                      onClick={() => handleSessionSwitch(session.id)}
                      style={{
                        width: '100%',
                        display: 'flex',
                        alignItems: 'center',
                        gap: 10,
                        padding: '10px 12px',
                        border: 'none',
                        backgroundColor: session.id === activeSessionId ? 'var(--accent-light)' : 'transparent',
                        color: session.id === activeSessionId ? 'var(--accent)' : 'var(--text-primary)',
                        fontSize: 13,
                        fontWeight: session.id === activeSessionId ? 600 : 400,
                        cursor: 'pointer',
                        textAlign: 'left',
                        transition: 'background-color 0.15s',
                      }}
                      onMouseEnter={e => {
                        if (session.id !== activeSessionId) {
                          e.currentTarget.style.backgroundColor = 'var(--bg-hover)';
                        }
                      }}
                      onMouseLeave={e => {
                        if (session.id !== activeSessionId) {
                          e.currentTarget.style.backgroundColor = 'transparent';
                        }
                      }}
                    >
                      <Server size={14} />
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div style={{ fontWeight: 600 }}>{session.name}</div>
                        <div style={{
                          fontSize: 10,
                          color: 'var(--text-muted)',
                          fontFamily: 'monospace',
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                          whiteSpace: 'nowrap',
                        }}>
                          {session.baseUrl}
                        </div>
                      </div>
                      {session.id === activeSessionId && (
                        <span style={{
                          fontSize: 9,
                          fontWeight: 700,
                          padding: '2px 6px',
                          borderRadius: 4,
                          backgroundColor: 'var(--accent)',
                          color: '#fff',
                        }}>
                          ACTIVE
                        </span>
                      )}
                    </button>
                  ))}

                  <button
                    onClick={() => {
                      setShowSessionDropdown(false);
                      navigate('/onboarding');
                    }}
                    style={{
                      width: '100%',
                      padding: '10px 12px',
                      border: 'none',
                      borderTop: '1px solid var(--border-subtle)',
                      backgroundColor: 'transparent',
                      color: 'var(--text-secondary)',
                      fontSize: 13,
                      fontWeight: 600,
                      cursor: 'pointer',
                      textAlign: 'center',
                      transition: 'background-color 0.15s',
                    }}
                    onMouseEnter={e => {
                      e.currentTarget.style.backgroundColor = 'var(--bg-hover)';
                    }}
                    onMouseLeave={e => {
                      e.currentTarget.style.backgroundColor = 'transparent';
                    }}
                  >
                    Manage Sessions...
                  </button>
                </div>
              </>
            )}
          </div>
        )}

        {/* Live Mode Toggle Button */}
        <button
          onClick={toggleLiveMode}
          title={isLiveMode ? 'Stop auto-refresh' : 'Start auto-refresh'}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 6,
            padding: '6px 12px',
            borderRadius: 8,
            fontSize: 12,
            fontWeight: 600,
            border: `1px solid ${isLiveMode ? 'var(--accent)' : 'var(--border-subtle)'}`,
            backgroundColor: isLiveMode ? 'var(--accent-light)' : 'var(--bg-elevated)',
            color: isLiveMode ? 'var(--accent)' : 'var(--text-secondary)',
            cursor: 'pointer',
            transition: 'all 0.2s ease',
          }}
        >
          {isLiveMode ? (
            <>
              <RadioTower size={14} className="animate-pulse" />
              <span>LIVE</span>
            </>
          ) : (
            <>
              <Radio size={14} />
              <span>OFF</span>
            </>
          )}
        </button>

        {/* Refresh Interval Selector */}
        <div className="w-28">
          <Select
            id="refresh-interval-select"
            value={refreshInterval}
            onChange={e => setRefreshInterval(Number(e.target.value))}
            options={refreshOptions.map(opt => ({ value: opt.value, label: opt.label }))}
          />
        </div>

        <div style={{ width: '1px', height: '20px', backgroundColor: 'var(--border-subtle)' }} />

        {/* Theme Switcher */}
        <Palette size={14} style={{ color: 'var(--text-muted)' }} />
        <div className="w-40">
          <Select
            id="theme-select"
            value={theme}
            onChange={e => setTheme(e.target.value)}
            options={themes.map(t => ({ value: t.id, label: t.label }))}
          />
        </div>
        {/* Accent dot */}
        <div
          className="w-3 h-3 rounded-full animate-pulse-dot"
          style={{ backgroundColor: 'var(--accent)', boxShadow: '0 0 8px var(--accent-glow)' }}
        />
      </div>
    </header>
  );
}
