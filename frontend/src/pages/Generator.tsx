import { useState, useCallback, useEffect } from 'react';
import { EllipsoidEditor } from '../components/EllipsoidEditor';
import { SamplingControls } from '../components/SamplingControls';
import { StatusBar } from '../components/StatusBar';
import { ResultsGallery } from '../components/ResultsGallery';
import type { SampleRequest, JobStatus, Structure } from '../services/api';
import { sampleProteins, getJobStatus, listStructures } from '../services/api';

const DEFAULT_PARAMS: SampleRequest = {
  guidance: 1.0,
  num_prots: 1,
  nu: 5,
  sigma: 6,
  helix_frac: 0.4,
  seed: 42,
  num_blobs: 9,
  checkpoint: 'pdb',
};

export function Generator() {
  const [params, setParams] = useState<SampleRequest>(DEFAULT_PARAMS);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [currentJob, setCurrentJob] = useState<JobStatus | null>(null);
  const [structures, setStructures] = useState<Structure[]>([]);
  const [selectedStructure, setSelectedStructure] = useState<Structure | undefined>();
  const [pollInterval, setPollInterval] = useState<ReturnType<typeof setInterval> | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [structuresLoading, setStructuresLoading] = useState(true);

  // Load existing structures on mount
  useEffect(() => {
    loadStructures();
  }, []);

  const loadStructures = async () => {
    setStructuresLoading(true);
    try {
      const res = await listStructures();
      setStructures(res.structures);
    } catch {
      // Backend might not be running
    } finally {
      setStructuresLoading(false);
    }
  };

  // Poll job status
  const startPolling = useCallback((jobId: string) => {
    const interval = setInterval(async () => {
      try {
        const status = await getJobStatus(jobId);
        setCurrentJob(status);
        if (status.status === 'done' || status.status === 'error') {
          clearInterval(interval);
          setPollInterval(null);
          if (status.status === 'done') await loadStructures();
        }
      } catch {
        clearInterval(interval);
        setPollInterval(null);
      }
    }, 5000); // Poll every 5s
    setPollInterval(interval);
  }, []);

  useEffect(() => {
    return () => { if (pollInterval) clearInterval(pollInterval); };
  }, [pollInterval]);

  const handleSubmit = async () => {
    setError(null);
    setIsSubmitting(true);
    try {
      const response = await sampleProteins(params);
      const initialJob: JobStatus = {
        job_id: response.job_id,
        status: 'pending',
        outdir: response.outdir,
        created_at: response.created_at,
        output_files: [],
      };
      setCurrentJob(initialJob);
      startPolling(response.job_id);
    } catch (err: unknown) {
      const e = err as { response?: { data?: { detail?: string } } };
      setError(e?.response?.data?.detail || 'Failed to connect to backend. Is the server running?');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '2rem 1.5rem', animation: 'fade-in 0.4s ease' }}>
      <div style={{ marginBottom: '2rem' }}>
        <h1 style={{ fontSize: '1.75rem', marginBottom: '0.4rem' }}>
          <span className="gradient-text">Protein Generator</span>
        </h1>
        <p className="text-secondary text-sm">
          Configure ellipsoids and sampling parameters, then submit a generation job.
        </p>
      </div>

      {/* Status bar */}
      {(currentJob || error) && (
        <div style={{ marginBottom: '1.5rem' }}>
          {error ? (
            <div style={{
              background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.3)',
              borderRadius: 'var(--radius-md)', padding: '0.875rem 1rem',
              color: '#f87171', fontSize: '0.875rem',
            }}>
              ⚠️ {error}
            </div>
          ) : (
            <StatusBar job={currentJob} />
          )}
        </div>
      )}

      {/* Main layout */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.25rem', alignItems: 'start' }}>
        {/* Left column */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          <EllipsoidEditor
            numBlobs={params.num_blobs}
            onNumBlobsChange={(n) => setParams(p => ({ ...p, num_blobs: n }))}
          />
          <SamplingControls
            params={params}
            onChange={setParams}
            onSubmit={handleSubmit}
            isLoading={isSubmitting || currentJob?.status === 'running'}
          />
        </div>

        {/* Right column */}
        <div>
          <ResultsGallery
            structures={structures}
            selectedPath={selectedStructure?.path}
            onSelect={(s) => setSelectedStructure(s)}
            isLoading={structuresLoading}
          />
          {structures.length > 0 && (
            <div style={{ marginTop: '1rem' }}>
              <button className="btn btn-secondary" onClick={loadStructures} style={{ fontSize: '0.8rem' }}>
                ↻ Refresh
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
