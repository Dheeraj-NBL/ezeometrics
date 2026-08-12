import React from 'react';
import { TrendingUp, TrendingDown } from 'lucide-react';

/**
 * Stat card with icon, value, label, and optional trend OR custom children.
 */
export function Card({ icon: Icon, label, value, sub, trend, accent, children, className = '' }) {
  if (children) {
    return (
      <div
        className={`relative overflow-hidden rounded-xl p-4 border transition-all duration-200 hover:scale-[1.01] ${className}`}
        style={{
          backgroundColor: 'var(--bg-surface)',
          borderColor: 'var(--border-subtle)',
          boxShadow: accent ? `0 0 20px ${accent}22` : undefined,
        }}
      >
        {accent && (
          <div
            className="absolute -top-8 -right-8 w-24 h-24 rounded-full blur-2xl opacity-20"
            style={{ backgroundColor: accent }}
          />
        )}
        <div className="relative">
          {children}
        </div>
      </div>
    );
  }

  return (
    <div
      className={`relative overflow-hidden rounded-xl p-4 border transition-all duration-200 hover:scale-[1.01] ${className}`}
      style={{
        backgroundColor: 'var(--bg-surface)',
        borderColor: 'var(--border-subtle)',
        boxShadow: accent ? `0 0 20px ${accent}22` : undefined,
      }}
    >
      {/* Glow blob */}
      {accent && (
        <div
          className="absolute -top-8 -right-8 w-24 h-24 rounded-full blur-2xl opacity-20"
          style={{ backgroundColor: accent }}
        />
      )}
      <div className="relative flex items-start justify-between">
        <div>
          <p className="text-xs uppercase tracking-wider mb-1" style={{ color: 'var(--text-muted)' }}>
            {label}
          </p>
          <p className="text-2xl font-bold" style={{ color: 'var(--text-primary)' }}>
            {value ?? '0'}
          </p>
          {sub && <p className="text-xs mt-1" style={{ color: 'var(--text-secondary)' }}>{sub}</p>}
          {trend !== undefined && (
            <div className={`flex items-center gap-1 text-xs mt-1 ${trend >= 0 ? 'text-red-400' : 'text-green-400'}`}>
              {trend >= 0 ? <TrendingUp size={12} /> : <TrendingDown size={12} />}
              <span>{Math.abs(trend)}%</span>
            </div>
          )}
        </div>
        {Icon && (
          <div
            className="p-2.5 rounded-lg"
            style={{ backgroundColor: accent ? `${accent}22` : 'var(--bg-elevated)', color: accent || 'var(--accent)' }}
          >
            <Icon size={18} />
          </div>
        )}
      </div>
    </div>
  );
}
