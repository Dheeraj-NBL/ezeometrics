import React from 'react';
import { Menu, Palette } from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';
import { Select } from './Select';

export function TopBar({ onToggleSidebar, title }) {
  const { theme, setTheme, themes } = useTheme();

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

      {/* Right: theme switcher */}
      <div className="flex items-center gap-3">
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
