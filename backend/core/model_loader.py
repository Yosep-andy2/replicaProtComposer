"""
Core model loader for ProtComposer — CPU-adapted.
Loads pretrained checkpoints with map_location='cpu' to avoid GPU requirement.
"""

import logging
import os
from pathlib import Path
from typing import Optional

import torch
import yaml

logger = logging.getLogger(__name__)


class ModelLoader:
    """Handles loading ProtComposer pretrained checkpoints onto CPU."""

    CHECKPOINT_MAP = {
        "pdb": "model_weights/trained_on_pdb.ckpt",
        "afdb": "model_weights/trained_on_afdb.ckpt",
    }

    def __init__(self, config_path: str = "config/default.yaml"):
        with open(config_path) as f:
            self.config = yaml.safe_load(f)
        self.device = torch.device("cpu")
        self._model = None
        self._loaded_ckpt: Optional[str] = None

    @property
    def model(self):
        if self._model is None:
            raise RuntimeError(
                "Model not loaded. Call load_checkpoint() first."
            )
        return self._model

    def get_checkpoint_path(self, checkpoint_key: str = "pdb") -> str:
        """Resolve checkpoint key ('pdb' | 'afdb') to filesystem path."""
        if checkpoint_key in self.CHECKPOINT_MAP:
            return self.CHECKPOINT_MAP[checkpoint_key]
        # Treat as direct file path
        return checkpoint_key

    def checkpoint_exists(self, checkpoint_key: str = "pdb") -> bool:
        ckpt_path = self.get_checkpoint_path(checkpoint_key)
        return Path(ckpt_path).exists()

    def load_checkpoint(self, checkpoint_key: str = "pdb") -> dict:
        """
        Load a pretrained checkpoint onto CPU.
        Returns the raw checkpoint dict for use by the sampler.
        """
        ckpt_path = self.get_checkpoint_path(checkpoint_key)

        if not Path(ckpt_path).exists():
            raise FileNotFoundError(
                f"Checkpoint not found: {ckpt_path}\n"
                f"Download from https://github.com/NVlabs/protcomposer/tree/main/model_weights\n"
                f"and place in backend/model_weights/"
            )

        if self._loaded_ckpt == ckpt_path and self._model is not None:
            logger.info(f"Checkpoint already loaded: {ckpt_path} (cached)")
            return self._model

        logger.info(f"Loading checkpoint: {ckpt_path} → CPU")
        # Force all tensors onto CPU regardless of how they were saved
        checkpoint = torch.load(ckpt_path, map_location=self.device)
        self._model = checkpoint
        self._loaded_ckpt = ckpt_path
        logger.info("Checkpoint loaded successfully.")
        return checkpoint

    def available_checkpoints(self) -> dict:
        """Return which checkpoints are present on disk."""
        return {
            key: {
                "path": path,
                "available": Path(path).exists(),
                "size_mb": (
                    round(Path(path).stat().st_size / 1e6, 1)
                    if Path(path).exists()
                    else None
                ),
            }
            for key, path in self.CHECKPOINT_MAP.items()
        }


# Singleton instance used across the FastAPI app lifecycle
_loader_instance: Optional[ModelLoader] = None


def get_loader() -> ModelLoader:
    global _loader_instance
    if _loader_instance is None:
        _loader_instance = ModelLoader()
    return _loader_instance
