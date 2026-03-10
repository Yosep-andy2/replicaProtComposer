import type { Structure } from '../services/api';

interface ResultsGalleryProps {
  structures: Structure[];
  selectedPath?: string;
  onSelect: (structure: Structure) => void;
  isLoading?: boolean;
}

function formatSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  return `${(bytes / 1024).toFixed(1)} KB`;
}

function formatDate(ts: number): string {
  return new Date(ts * 1000).toLocaleString();
}

export function ResultsGallery({ structures, selectedPath, onSelect, isLoading }: ResultsGalleryProps) {
  if (isLoading) {
    return (
      <div className="card flex-center" style={{ height: '200px', flexDirection: 'column', gap: '0.75rem' }}>
        <div className="spinner" />
        <span className="text-sm text-muted">Loading structures…</span>
      </div>
    );
  }

  if (structures.length === 0) {
    return (
      <div className="card flex-center" style={{ height: '200px', flexDirection: 'column', gap: '0.75rem' }}>
        <span style={{ fontSize: '2rem' }}>📂</span>
        <p className="text-sm text-muted">No structures generated yet.</p>
        <p className="text-xs text-muted">Submit a sampling job to generate your first protein.</p>
      </div>
    );
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
      <div className="flex-between">
        <h3 style={{ fontSize: '0.95rem' }}>
          <span style={{ marginRight: '0.5rem' }}>📁</span>
          Generated Structures
        </h3>
        <span className="badge badge-done">{structures.length} total</span>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', maxHeight: '500px', overflowY: 'auto' }}>
        {structures.map((s) => {
          const isSelected = s.path === selectedPath;
          return (
            <div
              key={s.path}
              onClick={() => onSelect(s)}
              id={`structure-${s.filename}`}
              style={{
                background: isSelected ? 'rgba(16, 185, 129, 0.08)' : 'var(--bg-card)',
                border: `1px solid ${isSelected ? 'var(--accent-primary)' : 'var(--border)'}`,
                borderRadius: 'var(--radius-md)',
                padding: '0.875rem 1rem',
                cursor: 'pointer',
                transition: 'all 0.2s ease',
                display: 'flex',
                alignItems: 'center',
                gap: '1rem',
              }}
              onMouseEnter={e => {
                if (!isSelected) (e.currentTarget as HTMLElement).style.borderColor = 'var(--border-accent)';
              }}
              onMouseLeave={e => {
                if (!isSelected) (e.currentTarget as HTMLElement).style.borderColor = 'var(--border)';
              }}
            >
              {/* PDB icon */}
              <div style={{
                width: '40px', height: '40px',
                background: isSelected ? 'rgba(16, 185, 129, 0.15)' : 'var(--bg-elevated)',
                borderRadius: 'var(--radius-sm)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                flexShrink: 0,
                fontSize: '1.2rem',
              }}>
                🧬
              </div>

              <div style={{ flex: 1, minWidth: 0 }}>
                <div className="text-sm" style={{
                  fontWeight: 600,
                  fontFamily: 'Fira Code, monospace',
                  color: isSelected ? 'var(--accent-primary)' : 'var(--text-primary)',
                  overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
                }}>
                  {s.filename}
                </div>
                <div className="flex-between" style={{ marginTop: '0.25rem' }}>
                  <span className="text-xs text-muted">{formatSize(s.size_bytes)}</span>
                  {s.job_id && (
                    <span className="text-xs" style={{ color: 'var(--text-muted)', fontFamily: 'monospace' }}>
                      job: {s.job_id}
                    </span>
                  )}
                </div>
                <div className="text-xs text-muted" style={{ marginTop: '0.1rem' }}>
                  {formatDate(s.created_at)}
                </div>
              </div>

              {isSelected && (
                <span style={{ color: 'var(--accent-primary)', fontSize: '1rem', flexShrink: 0 }}>●</span>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
