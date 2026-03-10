import { useEffect, useRef } from 'react';

interface ProteinViewerProps {
  pdbContent?: string;
  filename?: string;
}

declare global {
  interface Window {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    $3Dmol: any;
  }
}

export function ProteinViewer({ pdbContent, filename }: ProteinViewerProps) {
  const viewerRef = useRef<HTMLDivElement>(null);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const viewerInstanceRef = useRef<any>(null);

  useEffect(() => {
    if (!window.$3Dmol || !viewerRef.current) return;

    // Destroy existing viewer
    if (viewerInstanceRef.current) {
      viewerInstanceRef.current.clear();
    }

    const viewer = window.$3Dmol.createViewer(viewerRef.current, {
      backgroundColor: '#f8fafc',
    });
    viewerInstanceRef.current = viewer;

    if (pdbContent) {
      viewer.addModel(pdbContent, 'pdb');
      viewer.setStyle({}, {
        cartoon: {
          colorscheme: 'ssJmol', // Color by secondary structure
          thickness: 0.4,
        },
      });
      viewer.zoomTo();
      viewer.render();
      viewer.animate({ loop: 'backAndForth', reps: 0 });
    }
  }, [pdbContent]);

  const hasContent = Boolean(pdbContent);

  return (
    <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
      {/* Header */}
      <div className="flex-between" style={{ padding: '1rem 1.25rem', borderBottom: '1px solid var(--border)' }}>
        <h3 style={{ fontSize: '0.95rem' }}>
          <span style={{ marginRight: '0.5rem' }}>🧬</span>
          Protein Structure Viewer
        </h3>
        {filename && (
          <span className="text-mono text-xs" style={{ color: 'var(--accent-teal)' }}>{filename}</span>
        )}
      </div>

      {/* 3D viewport */}
      <div
        ref={viewerRef}
        id="protein-3d-viewer"
        style={{
          width: '100%',
          height: '380px',
          background: '#f8fafc',
          position: 'relative',
        }}
      >
        {!hasContent && (
          <div className="flex-center" style={{
            height: '100%',
            flexDirection: 'column',
            gap: '0.75rem',
            color: 'var(--text-muted)',
          }}>
            {/* Animated protein icon placeholder */}
            <svg width="64" height="64" viewBox="0 0 64 64" fill="none">
              <circle cx="32" cy="32" r="28" stroke="#10b981" strokeWidth="1.5" strokeDasharray="4 3" opacity="0.5">
                <animateTransform attributeName="transform" type="rotate" from="0 32 32" to="360 32 32" dur="12s" repeatCount="indefinite" />
              </circle>
              <path d="M16 32 Q24 20 32 32 Q40 44 48 32" stroke="#0ea5e9" strokeWidth="2.5" fill="none" strokeLinecap="round" />
              <circle cx="16" cy="32" r="3" fill="#10b981" />
              <circle cx="48" cy="32" r="3" fill="#0ea5e9" />
            </svg>
            <p className="text-sm">No structure loaded</p>
            <p className="text-xs">Select a structure from the results gallery</p>
          </div>
        )}
      </div>

      {/* Controls hint */}
      {hasContent && (
        <div style={{ padding: '0.6rem 1rem', borderTop: '1px solid var(--border)', display: 'flex', gap: '1.5rem' }}>
          {[['🖱️ Drag', 'rotate'], ['🖱️ Scroll', 'zoom'], ['⇧+drag', 'pan']].map(([key, action]) => (
            <span key={action} className="text-xs text-muted">
              <strong style={{ color: 'var(--text-secondary)' }}>{key}</strong> — {action}
            </span>
          ))}
        </div>
      )}
    </div>
  );
}
