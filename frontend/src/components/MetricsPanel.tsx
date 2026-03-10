interface MetricsPanelProps {
  designability?: Record<string, unknown>;
  alignment?: Record<string, unknown>;
  error?: string;
  isLoading?: boolean;
}

function MetricBar({ label, value, color }: { label: string; value: number; color: string }) {
  const pct = Math.min(100, Math.max(0, value * 100));
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
      <div className="flex-between">
        <span className="text-sm text-secondary">{label}</span>
        <span className="text-sm text-mono" style={{ color, fontWeight: 600 }}>
          {(value).toFixed(3)}
        </span>
      </div>
      <div style={{
        height: '6px', background: 'var(--bg-base)', borderRadius: '3px', overflow: 'hidden',
      }}>
        <div
          style={{
            height: '100%',
            width: `${pct}%`,
            background: color,
            borderRadius: '3px',
            boxShadow: `0 0 8px ${color}80`,
            transition: 'width 0.8s cubic-bezier(0.4,0,0.2,1)',
          }}
        />
      </div>
    </div>
  );
}

function extractMetrics(data: Record<string, unknown>): Array<{ label: string; value: number }> {
  const metrics: Array<{ label: string; value: number }> = [];
  for (const [key, val] of Object.entries(data)) {
    if (typeof val === 'number') {
      metrics.push({ label: key, value: val });
    } else if (val && typeof val === 'object') {
      // Try to extract from nested stdout
      const stdout = (val as Record<string, unknown>).stdout;
      if (typeof stdout === 'string') {
        const match = stdout.match(/(\d+\.\d+)/);
        if (match) metrics.push({ label: key, value: parseFloat(match[1]) });
      }
    }
  }
  return metrics;
}

export function MetricsPanel({ designability, alignment, error, isLoading }: MetricsPanelProps) {
  const designMetrics = designability ? extractMetrics(designability) : [];
  const alignMetrics = alignment ? extractMetrics(alignment) : [];
  const hasData = designMetrics.length > 0 || alignMetrics.length > 0;
  const hasRawOutput = Boolean(
    designability?.stdout || alignment?.stdout
  );

  if (isLoading) {
    return (
      <div className="card flex-center" style={{ height: '160px', flexDirection: 'column', gap: '0.75rem' }}>
        <div className="spinner" />
        <span className="text-sm text-muted">Computing metrics…</span>
      </div>
    );
  }

  return (
    <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
      <h3 style={{ fontSize: '0.95rem' }}>
        <span style={{ marginRight: '0.5rem' }}>📊</span>
        Evaluation Metrics
      </h3>

      {error && (
        <div style={{
          background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.3)',
          borderRadius: 'var(--radius-sm)', padding: '0.75rem', color: '#f87171',
          fontSize: '0.8rem',
        }}>
          {error}
        </div>
      )}

      {!hasData && !error && !hasRawOutput && (
        <div className="flex-center" style={{ height: '80px', flexDirection: 'column', gap: '0.5rem' }}>
          <span style={{ fontSize: '1.5rem' }}>📈</span>
          <p className="text-xs text-muted">Run evaluation to see metrics</p>
        </div>
      )}

      {designMetrics.length > 0 && (
        <div>
          <p className="text-xs text-muted" style={{ marginBottom: '0.75rem', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
            Designability
          </p>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            {designMetrics.slice(0, 5).map(m => (
              <MetricBar key={m.label} label={m.label} value={m.value} color="var(--accent-primary)" />
            ))}
          </div>
        </div>
      )}

      {alignMetrics.length > 0 && (
        <div>
          <p className="text-xs text-muted" style={{ marginBottom: '0.75rem', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
            Ellipsoid Alignment
          </p>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            {alignMetrics.slice(0, 5).map(m => (
              <MetricBar key={m.label} label={m.label} value={m.value} color="var(--accent-secondary)" />
            ))}
          </div>
        </div>
      )}

      {/* Raw output fallback */}
      {hasRawOutput && !hasData && (
        <div>
          <p className="text-xs text-muted" style={{ marginBottom: '0.5rem', fontWeight: 600, textTransform: 'uppercase' }}>Raw Output</p>
          {[designability?.stdout, alignment?.stdout].filter(Boolean).map((out, i) => (
            <pre key={i} className="text-mono text-xs" style={{
              background: 'var(--bg-base)', padding: '0.75rem', borderRadius: 'var(--radius-sm)',
              overflowX: 'auto', whiteSpace: 'pre-wrap', color: 'var(--text-secondary)',
              marginBottom: '0.5rem',
            }}>
              {String(out)}
            </pre>
          ))}
        </div>
      )}
    </div>
  );
}
