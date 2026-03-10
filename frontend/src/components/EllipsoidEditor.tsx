
interface Blob {
  id: number;
  size: number;
  color: string;
}

interface EllipsoidEditorProps {
  numBlobs: number;
  onNumBlobsChange: (n: number) => void;
}

const COLORS = [
  '#10b981','#0ea5e9','#14b8a6','#3b82f6',
  '#84cc16','#06b6d4','#10b981','#0284c7','#059669',
];

export function EllipsoidEditor({ numBlobs, onNumBlobsChange }: EllipsoidEditorProps) {
  const blobs: Blob[] = Array.from({ length: numBlobs }, (_, i) => ({
    id: i,
    size: 40 + Math.random() * 30,
    color: COLORS[i % COLORS.length],
  }));

  return (
    <div className="card" style={{ padding: '1.25rem' }}>
      <div className="flex-between mb-2">
        <h3 style={{ fontSize: '0.95rem' }}>
          <span style={{ marginRight: '0.5rem' }}>⬡</span>
          3D Ellipsoid Layout
        </h3>
        <span className="badge badge-running">{numBlobs} blobs</span>
      </div>

      {/* Visual ellipsoid canvas */}
      <div style={{
        background: 'var(--bg-base)',
        borderRadius: 'var(--radius-md)',
        border: '1px solid var(--border)',
        height: '160px',
        position: 'relative',
        overflow: 'hidden',
        marginBottom: '1rem',
      }}>
        {/* Grid lines */}
        <svg width="100%" height="100%" style={{ position: 'absolute', top: 0, left: 0, opacity: 0.3 }}>
          <defs>
            <pattern id="grid" width="20" height="20" patternUnits="userSpaceOnUse">
              <path d="M 20 0 L 0 0 0 20" fill="none" stroke="#cbd5e1" strokeWidth="1" />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#grid)" />
        </svg>

        {/* Render ellipsoids as overlapping circles */}
        {blobs.map((blob, i) => {
          const cols = Math.ceil(Math.sqrt(numBlobs));
          const x = 10 + (i % cols) * (80 / cols) + Math.random() * 10;
          const y = 15 + Math.floor(i / cols) * 55 + Math.random() * 20;
          return (
            <div
              key={blob.id}
              title={`Ellipsoid ${i + 1}`}
              style={{
                position: 'absolute',
                left: `${x}%`,
                top: `${y}%`,
                width: `${blob.size}px`,
                height: `${blob.size * 0.65}px`,
                background: `radial-gradient(ellipse at 35% 35%, ${blob.color}55, ${blob.color}22)`,
                border: `1.5px solid ${blob.color}80`,
                borderRadius: '50%',
                transform: `rotate(${-20 + i * 8}deg)`,
                transition: 'all 0.3s ease',
              }}
            />
          );
        })}

        <span style={{
          position: 'absolute', bottom: '8px', right: '10px',
          fontSize: '0.65rem', color: 'var(--text-muted)',
        }}>
          3D projection
        </span>
      </div>

      {/* Num blobs slider */}
      <div className="form-group">
        <div className="flex-between">
          <label className="form-label">Number of Ellipsoids</label>
          <span className="form-value">{numBlobs}</span>
        </div>
        <input
          type="range"
          min={1} max={20} step={1}
          value={numBlobs}
          onChange={e => onNumBlobsChange(Number(e.target.value))}
          id="num-blobs-slider"
        />
        <div className="flex-between" style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>
          <span>1 (minimal)</span>
          <span>20 (complex)</span>
        </div>
      </div>

      <p className="text-xs text-muted" style={{ marginTop: '0.75rem' }}>
        Each ellipsoid guides a secondary structure element. More blobs = more structural constraints.
      </p>
    </div>
  );
}
