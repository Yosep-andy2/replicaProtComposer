import { useNavigate } from 'react-router-dom';
import '../styles/Home.css';

export function Home() {
  const navigate = useNavigate();

  return (
    <div className="home-page">
      {/* Hero */}
      <section className="hero">
        <div className="hero-badge">
          <span className="badge badge-running">ICLR 2025 · Oral</span>
          <span className="badge badge-done">NVlabs × MIT CSAIL</span>
        </div>

        <h1 className="hero-title">
          Prot<span className="gradient-text">Composer</span>
        </h1>
        <p className="hero-subtitle">
          Compositional Protein Structure Generation<br />
          conditioned on <strong>3D Ellipsoids</strong>
        </p>
        <p className="hero-desc">
          Design protein backbones by specifying where secondary structures should appear in 3D space.
          This CPU-adapted replica enables exploration on standard laptop hardware.
        </p>

        <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center', flexWrap: 'wrap' }}>
          <button
            className="btn btn-primary"
            id="start-generating-btn"
            style={{ fontSize: '1rem', padding: '0.875rem 2rem' }}
            onClick={() => navigate('/generator')}
          >
            ▶ Start Generating
          </button>
          <a
            className="btn btn-secondary"
            href="https://github.com/NVlabs/protcomposer"
            target="_blank"
            rel="noreferrer"
          >
            GitHub →
          </a>
          <a
            className="btn btn-secondary"
            href="https://openreview.net/forum?id=0ctvBgKFgc"
            target="_blank"
            rel="noreferrer"
          >
            Paper →
          </a>
        </div>
      </section>

      {/* Hardware notice */}
      <div className="hardware-notice">
        <div className="hardware-notice-icon">💻</div>
        <div>
          <strong>CPU-Only Mode</strong>
          <p className="text-sm text-secondary" style={{ marginTop: '0.25rem' }}>
            Optimized for Intel Core i5 · 8 GB RAM · No GPU required.
            Generation takes 5–20 minutes per structure. Training is skipped — pretrained checkpoints are used.
          </p>
        </div>
      </div>

      {/* Feature cards */}
      <section className="feature-grid">
        {[
          {
            icon: '⬡',
            title: '3D Ellipsoid Control',
            desc: 'Define where secondary structures appear using configurable 3D ellipsoids. Fine-tune position, size, and density.',
            color: 'var(--accent-primary)',
          },
          {
            icon: '🧬',
            title: 'Backbone Generation',
            desc: 'Generate protein backbone structures conditioned on your ellipsoid layout using diffusion-based sampling.',
            color: 'var(--accent-teal)',
          },
          {
            icon: '📊',
            title: 'Designability Metrics',
            desc: 'Evaluate generated structures using designability scores and ellipsoid alignment metrics automatically.',
            color: 'var(--accent-secondary)',
          },
          {
            icon: '🔬',
            title: 'Interactive Viewer',
            desc: 'Inspect generated structures in 3D using the built-in molecular viewer with secondary structure coloring.',
            color: 'var(--accent-blue)',
          },
        ].map((f) => (
          <div key={f.title} className="feature-card card">
            <div className="feature-icon" style={{ background: `${f.color}20`, color: f.color }}>
              {f.icon}
            </div>
            <h3 style={{ fontSize: '1rem', marginTop: '0.75rem' }}>{f.title}</h3>
            <p className="text-sm" style={{ marginTop: '0.5rem' }}>{f.desc}</p>
          </div>
        ))}
      </section>

      {/* Steps */}
      <section className="steps-section">
        <h2 style={{ textAlign: 'center', marginBottom: '2rem' }}>How It Works</h2>
        <div className="steps-grid">
          {[
            { step: '01', title: 'Configure Ellipsoids', desc: 'Set the number of 3D blobs and their properties to define structural constraints.' },
            { step: '02', title: 'Set Parameters', desc: 'Choose guidance scale, helix fraction, checkpoint, and random seed.' },
            { step: '03', title: 'Generate', desc: 'Submit the job and wait. CPU generation takes 5–20 minutes per structure.' },
            { step: '04', title: 'Evaluate & View', desc: 'Inspect the 3D structure and run designability/alignment metrics.' },
          ].map((s) => (
            <div key={s.step} className="step-card">
              <div className="step-number">{s.step}</div>
              <h4 style={{ fontSize: '0.95rem', marginTop: '0.75rem' }}>{s.title}</h4>
              <p className="text-sm" style={{ marginTop: '0.4rem' }}>{s.desc}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
