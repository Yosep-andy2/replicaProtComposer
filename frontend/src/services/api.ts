import axios from 'axios';

const API_BASE = 'http://localhost:8000';

const api = axios.create({
  baseURL: API_BASE,
  headers: { 'Content-Type': 'application/json' },
});

// ─── Types ────────────────────────────────────────────────────────────────────

export interface SampleRequest {
  guidance: number;
  num_prots: number;
  nu: number;
  sigma: number;
  helix_frac: number;
  seed: number;
  num_blobs: number;
  checkpoint: 'pdb' | 'afdb';
}

export interface SampleResponse {
  job_id: string;
  status: string;
  outdir: string;
  created_at: string;
  message: string;
}

export interface JobStatus {
  job_id: string;
  status: 'pending' | 'running' | 'done' | 'error';
  outdir: string;
  created_at: string;
  finished_at?: string;
  output_files: string[];
  error_message?: string;
}

export interface Structure {
  filename: string;
  path: string;
  relative_path: string;
  job_id?: string;
  size_bytes: number;
  created_at: number;
}

export interface StructuresResponse {
  count: number;
  structures: Structure[];
}

export interface EvaluateResponse {
  results_dir: string;
  designability: Record<string, unknown>;
  alignment: Record<string, unknown>;
  error?: string;
}

export interface CheckpointInfo {
  path: string;
  available: boolean;
  size_mb?: number;
}

// ─── API Calls ────────────────────────────────────────────────────────────────

export async function sampleProteins(params: SampleRequest): Promise<SampleResponse> {
  const res = await api.post('/api/sample', params);
  return res.data;
}

export async function getJobStatus(jobId: string): Promise<JobStatus> {
  const res = await api.get(`/api/sample/${jobId}`);
  return res.data;
}

export async function listJobs(): Promise<JobStatus[]> {
  const res = await api.get('/api/sample');
  return res.data;
}

export async function listStructures(): Promise<StructuresResponse> {
  const res = await api.get('/api/structures');
  return res.data;
}

export async function getPdbContent(jobId: string, filename: string): Promise<string> {
  const res = await api.get(`/api/structures/${jobId}/${filename}`);
  return res.data;
}

export async function evaluateResults(resultsDir: string): Promise<EvaluateResponse> {
  const res = await api.post('/api/evaluate', { results_dir: resultsDir });
  return res.data;
}

export async function getCheckpoints(): Promise<Record<string, CheckpointInfo>> {
  const res = await api.get('/api/checkpoints');
  return res.data;
}

export async function getHealth(): Promise<{ status: string; device: string; checkpoints: Record<string, CheckpointInfo> }> {
  const res = await api.get('/api/health');
  return res.data;
}
