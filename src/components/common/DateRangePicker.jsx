import React from 'react';
import { Calendar } from 'lucide-react';

/**
 * Date range picker: two datetime-local inputs (from/to).
 */
export function DateRangePicker({ from, to, onFromChange, onToChange, className = '' }) {
  return (
    <div className={`flex flex-col sm:flex-row gap-2 ${className}`}>
      <div className="flex flex-col gap-1 flex-1">
        <label className="text-xs font-medium uppercase tracking-wide" style={{ color: 'var(--text-secondary)' }}>
          From
        </label>
        <div className="relative flex items-center">
          <Calendar size={13} className="absolute left-2.5 pointer-events-none" style={{ color: 'var(--text-muted)' }} />
          <input
            type="datetime-local"
            value={from}
            onChange={e => onFromChange(e.target.value)}
            className="w-full rounded-lg px-3 py-2 pl-8 text-sm outline-none transition-all cursor-pointer"
            style={{
              backgroundColor: 'var(--bg-elevated)',
              color: 'var(--text-primary)',
              border: '1px solid var(--border-subtle)',
              colorScheme: 'dark',
            }}
            onFocus={e => { e.target.style.borderColor = 'var(--accent)'; }}
            onBlur={e => { e.target.style.borderColor = 'var(--border-subtle)'; }}
          />
        </div>
      </div>
      <div className="flex flex-col gap-1 flex-1">
        <label className="text-xs font-medium uppercase tracking-wide" style={{ color: 'var(--text-secondary)' }}>
          To
        </label>
        <div className="relative flex items-center">
          <Calendar size={13} className="absolute left-2.5 pointer-events-none" style={{ color: 'var(--text-muted)' }} />
          <input
            type="datetime-local"
            value={to}
            onChange={e => onToChange(e.target.value)}
            className="w-full rounded-lg px-3 py-2 pl-8 text-sm outline-none transition-all cursor-pointer"
            style={{
              backgroundColor: 'var(--bg-elevated)',
              color: 'var(--text-primary)',
              border: '1px solid var(--border-subtle)',
              colorScheme: 'dark',
            }}
            onFocus={e => { e.target.style.borderColor = 'var(--accent)'; }}
            onBlur={e => { e.target.style.borderColor = 'var(--border-subtle)'; }}
          />
        </div>
      </div>
    </div>
  );
}
