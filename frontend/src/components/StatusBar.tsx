import type { JobStatus } from '../services/api';

interface StatusBarProps {
  job?: JobStatus | null;
  label?: string;
}

const STATUS_CONFIG = {
  pending: { label: 'Pending', color: '#fbbf24', badgeClass: 'badge-pending', icon: '⏳' },
  running: { label: 'Running', color: '#60a5fa', badgeClass: 'badge-running', icon: '⚡' },
  done:    { label: 'Complete', color: '#4ade80', badgeClass: 'badge-done',    icon: '✓' },
  error:   { label: 'Error',    color: '#f87171', badgeClass: 'badge-error',   icon: '✗' },
};

export function StatusBar({ job, label }: StatusBarProps) {
  if (!job) {
    return (
      <div style={{
        background: 'var(--bg-elevated)',
        border: '1px solid var(--border)',
        borderRadius: 'var(--radius-md)',
        padding: '0.75rem 1rem',
        display: 'flex',
        alignItems: 'center',
        gap: '0.75rem',
      }}>
        <div style={{
          width: '8px', height: '8px', borderRadius: '50%',
          background: 'var(--text-muted)',
        }} />
        <span className="text-sm text-muted">{label || 'No active job'}</span>
      </div>
    );
  }

  const config = STATUS_CONFIG[job.status] ?? STATUS_CONFIG.pending;
  const isRunning = job.status === 'running';

  return (
    <div style={{
      background: 'var(--bg-elevated)',
      border: `1px solid ${config.color}40`,
      borderRadius: 'var(--radius-md)',
      padding: '0.875rem 1rem',
      display: 'flex',
      alignItems: 'center',
      gap: '0.875rem',
      boxShadow: `0 0 12px ${config.color}20`,
    }}>
      {/* Animated dot */}
      <div style={{
        width: '10px', height: '10px', borderRadius: '50%',
        background: config.color,
        flexShrink: 0,
        animation: isRunning ? 'pulse-dot 1.2s ease-in-out infinite' : 'none',
        boxShadow: `0 0 6px ${config.color}`,
      }} />

      <div style={{ flex: 1, minWidth: 0 }}>
        <div className="flex-between">
          <span className="text-sm" style={{ fontWeight: 600 }}>
            {config.icon} {config.label}
          </span>
          <span className="text-mono text-xs text-muted">job: {job.job_id}</span>
        </div>
        {job.status === 'running' && (
          <p className="text-xs text-muted" style={{ marginTop: '0.25rem' }}>
            Generation in progress… (5–20 min on CPU). This page polls automatically.
          </p>
        )}
        {job.status === 'done' && job.output_files.length > 0 && (
          <p className="text-xs" style={{ marginTop: '0.25rem', color: '#4ade80' }}>
            {job.output_files.length} structure{job.output_files.length !== 1 ? 's' : ''} generated
            {job.finished_at && ` · ${new Date(job.finished_at).toLocaleTimeString()}`}
          </p>
        )}
        {job.status === 'error' && job.error_message && (
          <p className="text-xs text-error" style={{ marginTop: '0.25rem' }}>
            {job.error_message.slice(0, 200)}
          </p>
        )}
      </div>
    </div>
  );
}
