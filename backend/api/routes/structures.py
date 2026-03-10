"""
GET /api/structures — List all generated .pdb files across all jobs.
GET /api/structures/{job_id}/{filename} — Serve a specific .pdb file content.
"""

import logging
from pathlib import Path

from fastapi import APIRouter, HTTPException
from fastapi.responses import PlainTextResponse

from api.schemas import StructureInfo, StructuresResponse
from core.evaluator import list_structure_files

router = APIRouter(prefix="/api/structures", tags=["structures"])
logger = logging.getLogger(__name__)

RESULTS_BASE = "results"


@router.get("", response_model=StructuresResponse)
async def list_structures():
    """List all generated protein structure files (.pdb)."""
    files = list_structure_files(RESULTS_BASE)
    structures = [StructureInfo(**f) for f in files]
    return StructuresResponse(count=len(structures), structures=structures)


@router.get("/{job_id}/{filename}", response_class=PlainTextResponse)
async def get_pdb_file(job_id: str, filename: str):
    """
    Serve the raw content of a .pdb file for 3D visualization.
    Used by the frontend to load structures into 3Dmol.js.
    """
    pdb_path = Path(RESULTS_BASE) / job_id / filename

    if not pdb_path.exists():
        raise HTTPException(
            status_code=404,
            detail=f"Structure not found: {job_id}/{filename}",
        )

    if pdb_path.suffix.lower() != ".pdb":
        raise HTTPException(status_code=400, detail="Only .pdb files are served.")

    return pdb_path.read_text(encoding="utf-8")
