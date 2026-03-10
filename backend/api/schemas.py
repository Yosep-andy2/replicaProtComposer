"""
Pydantic v2 schemas for all ProtComposer API endpoints.
"""

from typing import Optional
from pydantic import BaseModel, Field, field_validator


# ─── Sample Endpoint ──────────────────────────────────────────────────────────

class SampleRequest(BaseModel):
    guidance: float = Field(
        default=1.0,
        ge=0.0,
        le=5.0,
        description="Guidance scale for ellipsoid conditioning (0=unconditioned, higher=stronger)",
    )
    num_prots: int = Field(
        default=1,
        ge=1,
        le=4,
        description="Number of proteins to generate. Keep ≤2 on 8GB RAM.",
    )
    nu: int = Field(default=5, ge=1, le=20, description="Blob distribution concentration")
    sigma: int = Field(default=6, ge=1, le=20, description="Blob size variance")
    helix_frac: float = Field(
        default=0.4,
        ge=0.0,
        le=1.0,
        description="Target fraction of helix secondary structure",
    )
    seed: int = Field(default=42, description="Random seed for reproducibility")
    num_blobs: int = Field(
        default=9, ge=1, le=20, description="Number of 3D ellipsoids to condition on"
    )
    checkpoint: str = Field(
        default="pdb",
        description="Checkpoint to use: 'pdb' (trained on PDB) or 'afdb' (AlphaFold DB)",
    )

    @field_validator("checkpoint")
    @classmethod
    def validate_checkpoint(cls, v: str) -> str:
        if v not in ("pdb", "afdb"):
            raise ValueError("checkpoint must be 'pdb' or 'afdb'")
        return v


class SampleResponse(BaseModel):
    job_id: str
    status: str
    outdir: str
    created_at: str
    message: str


class JobStatusResponse(BaseModel):
    job_id: str
    status: str
    outdir: str
    created_at: str
    finished_at: Optional[str] = None
    output_files: list[str] = []
    error_message: Optional[str] = None


# ─── Evaluate Endpoint ────────────────────────────────────────────────────────

class EvaluateRequest(BaseModel):
    results_dir: str = Field(
        description="Path to a results directory (relative to backend/ or absolute)"
    )


class EvaluateResponse(BaseModel):
    results_dir: str
    designability: dict = {}
    alignment: dict = {}
    error: Optional[str] = None


# ─── Structures Endpoint ──────────────────────────────────────────────────────

class StructureInfo(BaseModel):
    filename: str
    path: str
    relative_path: str
    job_id: Optional[str] = None
    size_bytes: int
    created_at: float


class StructuresResponse(BaseModel):
    count: int
    structures: list[StructureInfo]


# ─── Checkpoints Endpoint ─────────────────────────────────────────────────────

class CheckpointInfo(BaseModel):
    path: str
    available: bool
    size_mb: Optional[float] = None


class CheckpointsResponse(BaseModel):
    checkpoints: dict[str, CheckpointInfo]
