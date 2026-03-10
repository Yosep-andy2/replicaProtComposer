import { useState, useEffect } from 'react';
import { ProteinViewer } from '../components/ProteinViewer';
import { ResultsGallery } from '../components/ResultsGallery';
import { MetricsPanel } from '../components/MetricsPanel';
import type { Structure, EvaluateResponse } from '../services/api';
import { listStructures, getPdbContent, evaluateResults } from '../services/api';

export function Results() {
  const [structures, setStructures] = useState<Structure[]>([]);
  const [selected, setSelected] = useState<Structure | undefined>();
  const [pdbContent, setPdbContent] = useState<string | undefined>();
  const [evaluation, setEvaluation] = useState<EvaluateResponse | undefined>();
  const [loadingStructures, setLoadingStructures] = useState(true);
  const [loadingPdb, setLoadingPdb] = useState(false);
  const [evaluating, setEvaluating] = useState(false);

  useEffect(() => {
    loadStructures();
  }, []);

  const loadStructures = async () => {
    setLoadingStructures(true);
    try {
      const res = await listStructures();
      setStructures(res.structures);
    } catch {
      // pass
    } finally {
      setLoadingStructures(false);
    }
  };

  const handleSelect = async (s: Structure) => {
    setSelected(s);
    setPdbContent(undefined);
    setEvaluation(undefined);

    if (!s.job_id) return;
    setLoadingPdb(true);
    try {
      const content = await getPdbContent(s.job_id, s.filename);
      setPdbContent(content);
    } catch {
      setPdbContent(undefined);
    } finally {
      setLoadingPdb(false);
    }
  };

  const handleEvaluate = async () => {
    if (!selected?.job_id) return;
    setEvaluating(true);
    try {
      const result = await evaluateResults(`results/${selected.job_id}`);
      setEvaluation(result);
    } catch {
      setEvaluation({ results_dir: '', designability: {}, alignment: {}, error: 'Evaluation failed' });
    } finally {
      setEvaluating(false);
    }
  };

  return (
    <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '2rem 1.5rem', animation: 'fade-in 0.4s ease' }}>
      <div style={{ marginBottom: '2rem' }}>
        <h1 style={{ fontSize: '1.75rem', marginBottom: '0.4rem' }}>
          <span className="gradient-text">Results</span>
        </h1>
        <p className="text-secondary text-sm">View and evaluate generated protein structures.</p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '300px 1fr', gap: '1.25rem', alignItems: 'start' }}>
        {/* Sidebar */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <ResultsGallery
            structures={structures}
            selectedPath={selected?.path}
            onSelect={handleSelect}
            isLoading={loadingStructures}
          />
          <button className="btn btn-secondary" onClick={loadStructures} style={{ fontSize: '0.8rem' }}>
            ↻ Refresh
          </button>
        </div>

        {/* Main content */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          {/* Structure viewer */}
          <div style={{ position: 'relative' }}>
            {loadingPdb && (
              <div style={{
                position: 'absolute', inset: 0, zIndex: 10,
                background: 'rgba(10,13,20,0.6)', borderRadius: 'var(--radius-lg)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                backdropFilter: 'blur(4px)',
              }}>
                <div className="spinner" />
              </div>
            )}
            <ProteinViewer pdbContent={pdbContent} filename={selected?.filename} />
          </div>

          {/* Evaluate button */}
          {selected && (
            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
              <button
                className="btn btn-teal"
                onClick={handleEvaluate}
                disabled={evaluating || !selected.job_id}
                id="evaluate-btn"
              >
                {evaluating ? <><div className="spinner" /> Computing…</> : '📊 Run Evaluation'}
              </button>
              {!selected.job_id && (
                <span className="text-xs text-muted">Evaluation requires a job-generated structure.</span>
              )}
            </div>
          )}

          {/* Metrics */}
          <MetricsPanel
            designability={evaluation?.designability}
            alignment={evaluation?.alignment}
            error={evaluation?.error}
            isLoading={evaluating}
          />
        </div>
      </div>
    </div>
  );
}
