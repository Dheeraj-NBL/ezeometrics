import React from 'react';
import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard, ScrollText, Radio, BarChart2, Database,
  GitBranch, Turtle, Bell, Settings, Zap, Activity, Server
} from 'lucide-react';

const NAV = [
  { to: '/',              icon: LayoutDashboard, label: 'Overview' },
  { to: '/logs',          icon: ScrollText,       label: 'Log Explorer' },
  // { to: '/live',          icon: Radio,            label: 'Live Tail' },
  { to: '/runtime',       icon: Activity,         label: 'Runtime' },
  { to: '/metrics/api',   icon: BarChart2,        label: 'API Metrics' },
  { to: '/metrics/db',    icon: Database,         label: 'DB Metrics' },
  { to: '/traces',        icon: GitBranch,        label: 'Traces' },
  { to: '/slow',          icon: Turtle,           label: 'Slow Queries' },
  { to: '/alerts',        icon: Bell,             label: 'Alerts' },
  { to: '/settings',      icon: Settings,         label: 'Settings' },
  { to: '/onboarding',    icon: Server,           label: 'Sessions' },
];

export function Sidebar({ collapsed = false }) {
  return (
    <aside
      className="flex flex-col h-full border-r transition-all duration-300 select-none flex-shrink-0"
      style={{
        width: collapsed ? '68px' : '220px',
        backgroundColor: 'var(--bg-surface)',
        borderColor: 'var(--border-subtle)',
      }}
    >
      {/* Logo */}
      <div
        className="flex items-center gap-3 px-4 py-4 border-b h-14"
        style={{ borderColor: 'var(--border-subtle)', justifyContent: collapsed ? 'center' : 'flex-start' }}
      >
        <div
          className="flex-shrink-0 w-8 h-8 rounded-lg flex items-center justify-center glow-accent shadow-sm"
          style={{ backgroundColor: 'var(--accent)' }}
          title="Ezeo Metrics Observability"
        >
          <Zap size={16} className="text-white" />
        </div>
        {!collapsed && (
          <div className="overflow-hidden">
            <p className="text-sm font-bold tracking-tight leading-none" style={{ color: 'var(--text-primary)' }}>Ezeo Metrics</p>
            <p className="text-[10px] mt-1" style={{ color: 'var(--text-muted)' }}>Observability Hub</p>
          </div>
        )}
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto py-3 px-2 space-y-1">
        {NAV.map(({ to, icon: Icon, label }) => (
          <NavLink
            key={to}
            to={to}
            end={to === '/'}
            title={collapsed ? label : undefined}
            className={({ isActive }) =>
              `flex items-center gap-3 rounded-xl text-sm font-medium transition-all duration-150 group ${
                collapsed ? 'justify-center p-2.5 mx-auto' : 'px-3 py-2.5'
              }`
            }
            style={({ isActive }) => ({
              backgroundColor: isActive ? 'var(--accent-light)' : 'transparent',
              color: isActive ? 'var(--accent)' : 'var(--text-secondary)',
              borderColor: isActive ? 'var(--accent)' : 'transparent',
            })}
          >
            {({ isActive }) => (
              <>
                <Icon
                  size={18}
                  style={{
                    color: isActive ? 'var(--accent)' : 'var(--text-secondary)',
                    flexShrink: 0,
                    transition: 'transform 0.15s ease',
                  }}
                  className="group-hover:scale-110"
                />
                {!collapsed && (
                  <span className="truncate font-medium">{label}</span>
                )}
              </>
            )}
          </NavLink>
        ))}
      </nav>

      {/* Footer */}
      {!collapsed ? (
        <div
          className="px-4 py-3 border-t text-[11px] flex items-center justify-between"
          style={{ borderColor: 'var(--border-subtle)', color: 'var(--text-muted)' }}
        >
          <span>v1.0.0</span>
          <span className="flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
            Connected
          </span>
        </div>
      ) : (
        <div className="py-3 border-t flex justify-center" style={{ borderColor: 'var(--border-subtle)' }} title="System Online">
          <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse"></span>
        </div>
      )}
    </aside>
  );
}
