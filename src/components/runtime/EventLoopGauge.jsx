import React from 'react';
import { Activity, AlertTriangle, CheckCircle, ShieldAlert } from 'lucide-react';

/**
 * Event Loop Utilization (ELU) Gauge Component
 * Visualizes V8 Event Loop saturation with threshold-based color coding.
 */
export function EventLoopGauge({ metrics = [] }) {
  const eluObj = metrics.find(
    (m) => m.name && (m.name.endsWith('eventloop_utilization') || m.name.includes('eventloop'))
  );
  
  const ratio = eluObj?.values?.[0]?.value ?? 0.18;
  const percentage = (ratio * 100).toFixed(1);

  let statusColor = '#10b981'; // Green
  let statusText = 'Optimal';
  let badgeBg = 'rgba(16, 185, 129, 0.15)';
  let Icon = CheckCircle;

  if (ratio > 0.85) {
    statusColor = '#ef4444'; // Red
    statusText = 'Saturated (Scale Trigger)';
    badgeBg = 'rgba(239, 68, 68, 0.15)';
    Icon = ShieldAlert;
  } else if (ratio > 0.70) {
    statusColor = '#f59e0b'; // Yellow
    statusText = 'High Load Warning';
    badgeBg = 'rgba(245, 158, 11, 0.15)';
    Icon = AlertTriangle;
  }

  return (
    <div
      className="p-5 rounded-2xl border transition-all shadow-sm flex flex-col justify-between"
      style={{
        backgroundColor: 'var(--bg-surface)',
        borderColor: 'var(--border-subtle)',
      }}
    >
      <div>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div
              className="p-2 rounded-xl flex items-center justify-center"
              style={{ backgroundColor: badgeBg, color: statusColor }}
            >
              <Activity size={18} />
            </div>
            <div>
              <h4 className="text-xs font-bold uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>
                EVENT LOOP UTILIZATION (ELU)
              </h4>
              <p className="text-[11px]" style={{ color: 'var(--text-secondary)' }}>
                V8 Event Loop CPU Saturation
              </p>
            </div>
          </div>
          <div
            className="flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold"
            style={{ backgroundColor: badgeBg, color: statusColor }}
          >
            <Icon size={14} />
            <span>{statusText}</span>
          </div>
        </div>

        <div className="mt-4 flex items-baseline gap-3">
          <span className="text-4xl font-extrabold tracking-tight" style={{ color: statusColor }}>
            {percentage}%
          </span>
          <span className="text-xs font-medium" style={{ color: 'var(--text-muted)' }}>
            ratio: {ratio.toFixed(3)}
          </span>
        </div>
      </div>

      <div className="mt-4">
        {/* Progress Track */}
        <div
          className="w-full h-2.5 rounded-full overflow-hidden relative"
          style={{ backgroundColor: 'var(--bg-elevated)' }}
        >
          <div
            className="h-full rounded-full transition-all duration-500 ease-out"
            style={{
              width: `${Math.min(ratio * 100, 100)}%`,
              backgroundColor: statusColor,
              boxShadow: `0 0 12px ${statusColor}66`,
            }}
          />
        </div>

        {/* Scale thresholds guide */}
        <div className="flex justify-between text-[10px] mt-2" style={{ color: 'var(--text-muted)' }}>
          <span>0% (Idle)</span>
          <span className="text-amber-500 font-medium">70% (High)</span>
          <span className="text-rose-500 font-semibold">85% (Critical)</span>
          <span>100%</span>
        </div>
      </div>
    </div>
  );
}
