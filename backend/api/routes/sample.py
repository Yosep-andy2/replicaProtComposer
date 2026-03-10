"""
POST /api/sample — Submit a protein structure generation job.
GET  /api/sample/{job_id} — Poll job status.
"""

import logging
import threading
from fastapi import APIRouter, BackgroundTasks, HTTPException

from api.schemas import SampleRequest, SampleResponse, JobStatusResponse
from core.sampler import (
    SamplingParams,
    get_job,
    list_jobs,
    run_sampling_job,
    submit_sampling_job,
)

router = APIRouter(prefix="/api/sample", tags=["sampling"])
logger = logging.getLogger(__name__)


@router.post("", response_model=SampleResponse, status_code=202)
async def create_sample_job(
    request: SampleRequest,
    background_tasks: BackgroundTasks,
):
    """
    Submit a new protein structure generation job.

    The job runs asynchronously (can take 5–20 minutes on CPU).
    Poll GET /api/sample/{job_id} to check status.
    """
    params = SamplingParams(
        guidance=request.guidance,
        num_prots=request.num_prots,
        nu=request.nu,
        sigma=request.sigma,
        helix_frac=request.helix_frac,
        seed=request.seed,
        num_blobs=request.num_blobs,
        checkpoint=request.checkpoint,
    )

    job = submit_sampling_job(params)

    # Run in a background thread (not blocking the event loop)
    background_tasks.add_task(_run_job_thread, job.job_id)

    return SampleResponse(
        job_id=job.job_id,
        status=job.status,
        outdir=job.outdir,
        created_at=job.created_at,
        message=(
            f"Job submitted (ID: {job.job_id}). "
            "Poll GET /api/sample/{job_id} for status. "
            "Expected duration: 5–20 minutes on CPU."
        ),
    )


@router.get("/{job_id}", response_model=JobStatusResponse)
async def get_job_status(job_id: str):
    """Poll the status of a sampling job."""
    job = get_job(job_id)
    if not job:
        raise HTTPException(status_code=404, detail=f"Job '{job_id}' not found.")

    return JobStatusResponse(
        job_id=job.job_id,
        status=job.status,
        outdir=job.outdir,
        created_at=job.created_at,
        finished_at=job.finished_at,
        output_files=job.output_files,
        error_message=job.error_message,
    )


@router.get("", response_model=list[JobStatusResponse])
async def list_all_jobs():
    """List all submitted sampling jobs."""
    jobs = list_jobs()
    return [
        JobStatusResponse(
            job_id=j.job_id,
            status=j.status,
            outdir=j.outdir,
            created_at=j.created_at,
            finished_at=j.finished_at,
            output_files=j.output_files,
            error_message=j.error_message,
        )
        for j in jobs
    ]


def _run_job_thread(job_id: str):
    """Runs the sampling job in a background thread."""
    try:
        run_sampling_job(job_id)
    except Exception as e:
        logger.exception(f"Background job {job_id} crashed: {e}")
