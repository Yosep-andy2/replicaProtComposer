"""
CPU-adapted sampler for ProtComposer.

Wraps the original ProtComposer sampling logic (sample.py from NVlabs/protcomposer)
with CPU-specific adaptations:
  - Forces all tensors to CPU
  - Enforces batch_size=1 to stay within 8GB RAM
  - Integrates with the local FastAPI job system
"""

import logging
import os
import subprocess
import sys
import uuid
from dataclasses import dataclass, field
from datetime import datetime
from pathlib import Path
from typing import Optional

logger = logging.getLogger(__name__)


@dataclass
class SamplingParams:
    """Parameters for a single ProtComposer sampling run."""
    guidance: float = 1.0
    num_prots: int = 1
    nu: int = 5
    sigma: int = 6
    helix_frac: float = 0.4
    seed: int = 42
    num_blobs: int = 9
    checkpoint: str = "pdb"  # "pdb" | "afdb"
    # CPU-enforced — never allow > 1 on 8GB RAM
    batch_size: int = field(default=1, init=False)


@dataclass
class SamplingJob:
    """Represents a submitted sampling job."""
    job_id: str
    params: SamplingParams
    status: str  # "pending" | "running" | "done" | "error"
    outdir: str
    created_at: str
    finished_at: Optional[str] = None
    error_message: Optional[str] = None
    output_files: list = field(default_factory=list)


# In-memory job store (production would use Redis/DB)
_jobs: dict[str, SamplingJob] = {}


def _checkpoint_path(key: str) -> str:
    paths = {
        "pdb": "model_weights/trained_on_pdb.ckpt",
        "afdb": "model_weights/trained_on_afdb.ckpt",
    }
    return paths.get(key, key)


def submit_sampling_job(params: SamplingParams) -> SamplingJob:
    """
    Creates and enqueues a sampling job.
    The actual execution is triggered by run_sampling_job().
    """
    job_id = str(uuid.uuid4())[:8]
    outdir = f"results/{job_id}"
    Path(outdir).mkdir(parents=True, exist_ok=True)

    job = SamplingJob(
        job_id=job_id,
        params=params,
        status="pending",
        outdir=outdir,
        created_at=datetime.utcnow().isoformat(),
    )
    _jobs[job_id] = job
    logger.info(f"Job created: {job_id}")
    return job


def run_sampling_job(job_id: str) -> SamplingJob:
    """
    Executes the sampling job synchronously (runs sample.py as subprocess).
    In production, this would be run in a background thread/process.

    The original ProtComposer sample.py is expected to be present at:
    backend/protcomposer/sample.py (cloned from NVlabs/protcomposer)
    """
    job = _jobs.get(job_id)
    if not job:
        raise KeyError(f"Job not found: {job_id}")

    job.status = "running"
    params = job.params
    ckpt = _checkpoint_path(params.checkpoint)

    if not Path(ckpt).exists():
        job.status = "error"
        job.error_message = (
            f"Checkpoint not found: {ckpt}. "
            "Please download from https://github.com/NVlabs/protcomposer/tree/main/model_weights "
            "and place in backend/model_weights/"
        )
        return job

    # Build the command (delegates to original ProtComposer sample.py)
    sample_script = Path("protcomposer/sample.py")
    if not sample_script.exists():
        job.status = "error"
        job.error_message = (
            "protcomposer/sample.py not found. "
            "Clone https://github.com/NVlabs/protcomposer into backend/protcomposer/"
        )
        return job

    cmd = [
        sys.executable, str(sample_script),
        "--guidance", str(params.guidance),
        "--num_prots", str(params.num_prots),
        "--nu", str(params.nu),
        "--sigma", str(params.sigma),
        "--helix_frac", str(params.helix_frac),
        "--seed", str(params.seed),
        "--outdir", job.outdir,
        "--num_blobs", str(params.num_blobs),
        "--ckpt", ckpt,
    ]

    logger.info(f"[Job {job_id}] Running: {' '.join(cmd)}")

    try:
        env = os.environ.copy()
        # Force CPU — override any CUDA settings
        env["CUDA_VISIBLE_DEVICES"] = ""
        env["TORCH_DEVICE"] = "cpu"

        result = subprocess.run(
            cmd,
            capture_output=True,
            text=True,
            env=env,
            cwd=Path(__file__).parent.parent,  # Run from backend/
        )

        if result.returncode != 0:
            job.status = "error"
            job.error_message = result.stderr[-2000:]  # Last 2000 chars of stderr
            logger.error(f"[Job {job_id}] Failed:\n{result.stderr}")
        else:
            job.status = "done"
            # Collect output .pdb files
            job.output_files = [
                str(p) for p in Path(job.outdir).glob("**/*.pdb")
            ]
            logger.info(
                f"[Job {job_id}] Done. Generated {len(job.output_files)} structures."
            )

    except Exception as exc:
        job.status = "error"
        job.error_message = str(exc)
        logger.exception(f"[Job {job_id}] Exception during sampling")

    job.finished_at = datetime.utcnow().isoformat()
    return job


def get_job(job_id: str) -> Optional[SamplingJob]:
    return _jobs.get(job_id)


def list_jobs() -> list[SamplingJob]:
    return list(_jobs.values())
