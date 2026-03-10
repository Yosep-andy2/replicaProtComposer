import type { SampleRequest } from '../services/api';

interface SamplingControlsProps {
  params: SampleRequest;
  onChange: (params: SampleRequest) => void;
  onSubmit: () => void;
  isLoading: boolean;
}

interface SliderFieldProps {
  id: string;
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  onChange: (v: number) => void;
  description?: string;
}

function SliderField({ id, label, value, min, max, step, onChange, description }: SliderFieldProps) {
  return (
    <div className="form-group">
      <div className="flex-between">
        <label className="form-label" htmlFor={id}>{label}</label>
        <span className="form-value">{value}</span>
      </div>
      <input
        id={id}
        type="range"
        min={min} max={max} step={step}
        value={value}
        onChange={e => onChange(Number(e.target.value))}
      />
      {description && (
        <p className="text-xs text-muted" style={{ marginTop: '0.2rem' }}>{description}</p>
      )}
    </div>
  );
}

export function SamplingControls({ params, onChange, onSubmit, isLoading }: SamplingControlsProps) {
  const set = (key: keyof SampleRequest) => (val: number | string) =>
    onChange({ ...params, [key]: val });

  return (
    <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
      <h3 style={{ fontSize: '0.95rem' }}>
        <span style={{ marginRight: '0.5rem' }}>⚙️</span>
        Sampling Parameters
      </h3>

      {/* Checkpoint selector */}
      <div className="form-group">
        <label className="form-label" htmlFor="checkpoint-select">Training Dataset</label>
        <select
          id="checkpoint-select"
          value={params.checkpoint}
          onChange={e => set('checkpoint')(e.target.value)}
          style={{ background: 'var(--bg-elevated)', color: 'var(--text-primary)' }}
        >
          <option value="pdb">PDB (Protein Data Bank)</option>
          <option value="afdb">AlphaFold Database (AFDB)</option>
        </select>
        <p className="text-xs text-muted" style={{ marginTop: '0.2rem' }}>
          Choose the checkpoint trained on PDB or AlphaFold structures.
        </p>
      </div>

      <hr className="divider" />

      <SliderField
        id="guidance"
        label="Guidance Scale"
        value={params.guidance}
        min={0} max={5} step={0.1}
        onChange={set('guidance') as (v: number) => void}
        description="0 = unconditioned, higher = stronger ellipsoid adherence"
      />

      <SliderField
        id="num-prots"
        label="Proteins to Generate"
        value={params.num_prots}
        min={1} max={4} step={1}
        onChange={set('num_prots') as (v: number) => void}
        description="Keep at 1 on 8GB RAM. Each protein takes 5–20 min on CPU."
      />

      <SliderField
        id="helix-frac"
        label="Helix Fraction"
        value={params.helix_frac}
        min={0} max={1} step={0.05}
        onChange={set('helix_frac') as (v: number) => void}
        description="Target fraction of α-helical secondary structure (0–1)"
      />

      <SliderField
        id="nu"
        label="Nu (blob concentration)"
        value={params.nu}
        min={1} max={20} step={1}
        onChange={set('nu') as (v: number) => void}
        description="Controls how tightly blobs are concentrated"
      />

      <SliderField
        id="sigma"
        label="Sigma (blob size)"
        value={params.sigma}
        min={1} max={20} step={1}
        onChange={set('sigma') as (v: number) => void}
        description="Controls the size variance of the ellipsoids"
      />

      <hr className="divider" />

      <div className="grid-2">
        <div className="form-group">
          <label className="form-label" htmlFor="seed-input">Random Seed</label>
          <input
            id="seed-input"
            type="number"
            value={params.seed}
            onChange={e => set('seed')(Number(e.target.value))}
          />
        </div>
      </div>

      <button
        className="btn btn-primary w-full"
        onClick={onSubmit}
        disabled={isLoading}
        id="generate-btn"
        style={{ marginTop: '0.5rem', padding: '0.75rem', fontSize: '1rem' }}
      >
        {isLoading ? (
          <>
            <div className="spinner" />
            Submitting Job…
          </>
        ) : (
          <>
            ▶ Generate Protein Structure
          </>
        )}
      </button>

      <p className="text-xs text-muted" style={{ textAlign: 'center' }}>
        ⏱ Expected time: 5–20 min on CPU. Job runs in background.
      </p>
    </div>
  );
}
