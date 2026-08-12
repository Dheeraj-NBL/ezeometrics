import React from 'react';

/**
 * Themed input with optional icon and label.
 */
export function Input({
  label,
  id,
  icon: Icon,
  className = '',
  type = 'text',
  ...props
}) {
  return (
    <div className={`flex flex-col gap-1 ${className}`}>
      {label && (
        <label htmlFor={id} className="text-xs font-medium text-secondary uppercase tracking-wide">
          {label}
        </label>
      )}
      <div className="relative flex items-center">
        {Icon && (
          <span className="absolute left-3 pointer-events-none text-muted">
            <Icon size={14} />
          </span>
        )}
        <input
          id={id}
          type={type}
          className={`
            w-full bg-elevated border border-subtle rounded-lg px-3 py-2 text-primary text-sm
            placeholder:text-muted outline-none transition-all duration-200
            focus:border-accent focus:ring-1 focus:ring-[var(--accent)]
            ${Icon ? 'pl-9' : ''}
          `}
          style={{ borderColor: 'var(--border-subtle)', backgroundColor: 'var(--bg-elevated)', color: 'var(--text-primary)' }}
          {...props}
        />
      </div>
    </div>
  );
}
