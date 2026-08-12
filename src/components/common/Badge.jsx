import React from 'react';

const LEVEL_STYLES = {
  error:    { bg: 'rgba(239,68,68,0.15)',  color: '#ef4444', border: 'rgba(239,68,68,0.3)',  dot: '#ef4444' },
  warn:     { bg: 'rgba(245,158,11,0.15)', color: '#f59e0b', border: 'rgba(245,158,11,0.3)', dot: '#f59e0b' },
  warning:  { bg: 'rgba(245,158,11,0.15)', color: '#f59e0b', border: 'rgba(245,158,11,0.3)', dot: '#f59e0b' },
  info:     { bg: 'rgba(59,130,246,0.15)', color: '#3b82f6', border: 'rgba(59,130,246,0.3)', dot: '#3b82f6' },
  debug:    { bg: 'rgba(139,92,246,0.15)', color: '#8b5cf6', border: 'rgba(139,92,246,0.3)', dot: '#8b5cf6' },
  healthy:  { bg: 'rgba(16,185,129,0.15)', color: '#10b981', border: 'rgba(16,185,129,0.3)', dot: '#10b981' },
  up:       { bg: 'rgba(16,185,129,0.15)', color: '#10b981', border: 'rgba(16,185,129,0.3)', dot: '#10b981' },
  idle:     { bg: 'rgba(139,92,246,0.15)', color: '#a78bfa', border: 'rgba(139,92,246,0.3)', dot: '#a78bfa' },
  degraded: { bg: 'rgba(245,158,11,0.15)', color: '#f59e0b', border: 'rgba(245,158,11,0.3)', dot: '#f59e0b' },
  down:     { bg: 'rgba(239,68,68,0.15)',  color: '#ef4444', border: 'rgba(239,68,68,0.3)',  dot: '#ef4444' },
};

export function Badge({ value, className = '', showDot = false }) {
  const key = (value || '').toLowerCase();
  const style = LEVEL_STYLES[key] || {
    bg: 'var(--bg-elevated)',
    color: 'var(--text-secondary)',
    border: 'var(--border-subtle)',
    dot: 'var(--text-muted)',
  };

  const label = (value || 'UNKNOWN').toUpperCase();

  return (
    <span
      className={`inline-flex items-center justify-center gap-1.5 px-2 py-0.5 rounded-md text-[10px] font-bold uppercase select-none w-fit ${className}`}
      style={{
        backgroundColor: style.bg,
        color: style.color,
        border: `1px solid ${style.border}`,
        lineHeight: '1.2',
        letterSpacing: '0.02em',
        whiteSpace: 'nowrap',
      }}
    >
      {showDot && (
        <span
          className="w-1.5 h-1.5 rounded-full flex-shrink-0"
          style={{ backgroundColor: style.dot }}
        />
      )}
      <span style={{ display: 'inline-block' }}>{label}</span>
    </span>
  );
}
