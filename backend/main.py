"""
ProtComposer Replica — FastAPI Backend
Entry point: uvicorn main:app --reload --port 8000
"""

import logging
import os
from contextlib import asynccontextmanager
from pathlib import Path

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse

from api.routes import sample, evaluate, structures
from core.model_loader import get_loader

# ─── Logging ──────────────────────────────────────────────────────────────────
logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s | %(levelname)-8s | %(name)s: %(message)s",
)
logger = logging.getLogger("protcomposer")

# ─── Ensure required directories exist ────────────────────────────────────────
for directory in ["results", "model_weights", "data/test_set"]:
    Path(directory).mkdir(parents=True, exist_ok=True)


# ─── Lifespan (startup/shutdown) ──────────────────────────────────────────────
@asynccontextmanager
async def lifespan(app: FastAPI):
    """
    On startup: pre-check for checkpoints and log hardware warning.
    On shutdown: clean up resources.
    """
    logger.info("=" * 60)
    logger.info("ProtComposer Replica API — Starting up")
    logger.info("Device: CPU (GPU not required)")
    logger.info("=" * 60)

    loader = get_loader()
    ckpts = loader.available_checkpoints()
    any_available = any(v["available"] for v in ckpts.values())

    if not any_available:
        logger.warning(
            "⚠️  No pretrained checkpoints found in model_weights/.\n"
            "   Download from https://github.com/NVlabs/protcomposer/tree/main/model_weights\n"
            "   Sampling endpoints will return an error until checkpoints are present."
        )
    else:
        for key, info in ckpts.items():
            if info["available"]:
                logger.info(f"✓ Checkpoint available: {key} ({info['size_mb']} MB)")

    yield
    logger.info("ProtComposer Replica API — Shutting down")


# ─── App ──────────────────────────────────────────────────────────────────────
app = FastAPI(
    title="ProtComposer Replica API",
    description=(
        "CPU-adapted REST API for compositional protein structure generation "
        "using 3D ellipsoids. Based on NVlabs/protcomposer (ICLR 2025)."
    ),
    version="1.0.0",
    docs_url="/docs",
    redoc_url="/redoc",
    lifespan=lifespan,
)

# ─── CORS ─────────────────────────────────────────────────────────────────────
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",   # Vite dev server
        "http://localhost:3000",   # Alternative dev port
        "http://127.0.0.1:5173",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ─── Routes ───────────────────────────────────────────────────────────────────
app.include_router(sample.router)
app.include_router(evaluate.router)
app.include_router(structures.router)


@app.get("/", tags=["health"])
async def root():
    return {
        "name": "ProtComposer Replica API",
        "version": "1.0.0",
        "status": "running",
        "device": "cpu",
        "docs": "/docs",
    }


@app.get("/api/health", tags=["health"])
async def health():
    loader = get_loader()
    ckpts = loader.available_checkpoints()
    return {
        "status": "ok",
        "device": "cpu",
        "checkpoints": ckpts,
    }


@app.get("/api/checkpoints", tags=["checkpoints"])
async def get_checkpoints():
    loader = get_loader()
    return loader.available_checkpoints()
