"""
POST /api/evaluate — Run designability + alignment evaluation on a results directory.
"""

import logging
from fastapi import APIRouter, HTTPException

from api.schemas import EvaluateRequest, EvaluateResponse
from core.evaluator import evaluate_results

router = APIRouter(prefix="/api/evaluate", tags=["evaluation"])
logger = logging.getLogger(__name__)


@router.post("", response_model=EvaluateResponse)
async def run_evaluation(request: EvaluateRequest):
    """
    Evaluate generated structures in a results directory.

    Computes:
      - Designability score (how well the sequence folds back to the predicted structure)
      - Ellipsoid alignment score (how well the structure adheres to the ellipsoid constraints)

    Note: Requires the original ProtComposer evaluation scripts (from NVlabs/protcomposer)
    to be present in backend/protcomposer/scripts/.
    """
    logger.info(f"Evaluation requested for: {request.results_dir}")

    result = evaluate_results(request.results_dir)

    return EvaluateResponse(
        results_dir=result.results_dir,
        designability=result.designability,
        alignment=result.alignment,
        error=result.error,
    )
