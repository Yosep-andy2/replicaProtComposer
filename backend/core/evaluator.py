"""
Evaluation wrapper for ProtComposer.
Runs designability and ellipsoid alignment metrics on generated structures.
"""

import logging
import subprocess
import sys
from pathlib import Path
from typing import Optional

logger = logging.getLogger(__name__)


class EvaluationResult:
    def __init__(
        self,
        results_dir: str,
        designability: Optional[dict] = None,
        alignment: Optional[dict] = None,
        error: Optional[str] = None,
    ):
        self.results_dir = results_dir
        self.designability = designability or {}
        self.alignment = alignment or {}
        self.error = error

    def to_dict(self) -> dict:
        return {
            "results_dir": self.results_dir,
            "designability": self.designability,
            "alignment": self.alignment,
            "error": self.error,
        }


def evaluate_results(results_dir: str) -> EvaluationResult:
    """
    Runs designability + alignment evaluation on a results directory.

    Requires:
      - backend/protcomposer/scripts/evaluate_designability.py
      - backend/protcomposer/scripts/evaluate_alignment.py
    These come from cloning https://github.com/NVlabs/protcomposer
    """
    rdir = Path(results_dir)
    if not rdir.exists():
        return EvaluationResult(
            results_dir=results_dir,
            error=f"Results directory not found: {results_dir}",
        )

    pdb_files = list(rdir.glob("**/*.pdb"))
    if not pdb_files:
        return EvaluationResult(
            results_dir=results_dir,
            error="No .pdb files found in results directory.",
        )

    designability_result = _run_script(
        "protcomposer/scripts/evaluate_designability.py", results_dir
    )
    alignment_result = _run_script(
        "protcomposer/scripts/evaluate_alignment.py", results_dir
    )

    errors = []
    if designability_result.get("error"):
        errors.append(f"Designability: {designability_result['error']}")
    if alignment_result.get("error"):
        errors.append(f"Alignment: {alignment_result['error']}")

    return EvaluationResult(
        results_dir=results_dir,
        designability=designability_result,
        alignment=alignment_result,
        error="; ".join(errors) if errors else None,
    )


def _run_script(script_path: str, results_dir: str) -> dict:
    """Helper to run an evaluation script and capture JSON-like output."""
    script = Path(script_path)
    if not script.exists():
        return {
            "error": (
                f"{script_path} not found. "
                "Clone https://github.com/NVlabs/protcomposer into backend/protcomposer/"
            )
        }

    cmd = [sys.executable, "-m", script_path.replace("/", ".").replace(".py", ""),
           "--dir", results_dir]

    try:
        result = subprocess.run(
            cmd,
            capture_output=True,
            text=True,
            cwd=Path(__file__).parent.parent,
        )
        return {
            "stdout": result.stdout.strip(),
            "stderr": result.stderr.strip()[-500:] if result.stderr else "",
            "returncode": result.returncode,
            "error": result.stderr.strip()[-200:] if result.returncode != 0 else None,
        }
    except Exception as exc:
        return {"error": str(exc)}


def list_structure_files(results_base: str = "results") -> list[dict]:
    """List all .pdb files in the results directory tree."""
    base = Path(results_base)
    if not base.exists():
        return []

    structures = []
    for pdb_file in sorted(base.glob("**/*.pdb")):
        stat = pdb_file.stat()
        structures.append({
            "filename": pdb_file.name,
            "path": str(pdb_file),
            "relative_path": str(pdb_file.relative_to(base)),
            "job_id": pdb_file.parent.name if pdb_file.parent != base else None,
            "size_bytes": stat.st_size,
            "created_at": stat.st_mtime,
        })
    return structures
