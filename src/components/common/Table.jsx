import React, { useState } from 'react';
import { ChevronUp, ChevronDown } from 'lucide-react';
import { Spinner } from './Spinner';

/**
 * Sortable data table with loading skeleton, empty state, and row click.
 * columns: [{ key, label, render?, sortable?, width? }]
 */
export function Table({ columns = [], rows = [], loading = false, onRowClick, emptyMessage = 'No data found', keyField = 'id', className = '' }) {
  const [sortKey, setSortKey] = useState(null);
  const [sortDir, setSortDir] = useState('asc');

  const handleSort = (key) => {
    if (sortKey === key) {
      setSortDir(d => d === 'asc' ? 'desc' : 'asc');
    } else {
      setSortKey(key);
      setSortDir('asc');
    }
  };

  const sorted = [...rows].sort((a, b) => {
    if (!sortKey) return 0;
    const av = a[sortKey]; const bv = b[sortKey];
    if (av == null) return 1; if (bv == null) return -1;
    const cmp = typeof av === 'number' ? av - bv : String(av).localeCompare(String(bv));
    return sortDir === 'asc' ? cmp : -cmp;
  });

  return (
    <div className={`overflow-auto rounded-xl border ${className}`} style={{ borderColor: 'var(--border-subtle)' }}>
      <table className="w-full text-sm border-collapse">
        <thead>
          <tr style={{ backgroundColor: 'var(--bg-elevated)', borderBottom: '1px solid var(--border-subtle)' }}>
            {columns.map(col => (
              <th
                key={col.key}
                className={`px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider select-none ${col.sortable !== false ? 'cursor-pointer hover:opacity-80' : ''}`}
                style={{ color: 'var(--text-secondary)', width: col.width }}
                onClick={() => col.sortable !== false && handleSort(col.key)}
              >
                <div className="flex items-center gap-1.5">
                  {col.label}
                  {col.sortable !== false && (
                    <span className="flex flex-col opacity-50">
                      {sortKey === col.key && sortDir === 'asc'
                        ? <ChevronUp size={10} />
                        : sortKey === col.key && sortDir === 'desc'
                          ? <ChevronDown size={10} />
                          : <span className="text-[8px] leading-none">⇅</span>
                      }
                    </span>
                  )}
                </div>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {loading ? (
            Array.from({ length: 5 }).map((_, i) => (
              <tr key={i} style={{ borderBottom: '1px solid var(--border-subtle)' }}>
                {columns.map(col => (
                  <td key={col.key} className="px-4 py-3">
                    <div className="h-3 rounded animate-pulse" style={{ backgroundColor: 'var(--bg-elevated)', width: `${40 + Math.random() * 40}%` }} />
                  </td>
                ))}
              </tr>
            ))
          ) : sorted.length === 0 ? (
            <tr>
              <td colSpan={columns.length} className="px-4 py-12 text-center" style={{ color: 'var(--text-muted)' }}>
                {emptyMessage}
              </td>
            </tr>
          ) : (
            sorted.map((row, i) => (
              <tr
                key={row[keyField] ?? i}
                className="table-row-hover transition-colors duration-100"
                style={{ borderBottom: '1px solid var(--border-subtle)' }}
                onClick={() => onRowClick?.(row)}
              >
                {columns.map(col => (
                  <td key={col.key} className="px-4 py-3" style={{ color: 'var(--text-primary)' }}>
                    {col.render ? col.render(row[col.key], row) : (row[col.key] ?? '—')}
                  </td>
                ))}
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}
