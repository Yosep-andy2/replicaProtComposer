# ProtComposer Replica

A full-stack web application replicating [NVlabs/protcomposer](https://github.com/NVlabs/protcomposer) —
compositional protein structure generation conditioned on 3D ellipsoids (ICLR 2025).

## Hardware Requirements
- CPU: Intel Core i5 or better
- RAM: 8 GB (batch_size=1 enforced)
- GPU: Not required (CPU-only PyTorch)
- Storage: ≥ 20 GB free

## Project Structure
```
replicaProtComposer/
├── backend/          # FastAPI REST API + CPU-adapted inference engine
└── frontend/         # Vite + React + TypeScript UI
```

## Quick Start

### 1. Backend
```powershell
cd backend
.\setup_env.ps1           # Creates conda env and installs deps
conda activate protcomposer
uvicorn main:app --reload --port 8000
```

### 2. Frontend
```bash
cd frontend
npm install
npm run dev               # Serves at http://localhost:5173
```

### 3. Download Pretrained Checkpoints
Place these files in `backend/model_weights/`:
- `trained_on_pdb.ckpt`
- `trained_on_afdb.ckpt`

Download from: https://github.com/NVlabs/protcomposer/tree/main/model_weights

### 4. Test Data
Download 5–10 `.pdb` files from:
- [RCSB PDB](https://www.rcsb.org/)
- [AlphaFold DB](https://alphafold.ebi.ac.uk/)

Place them in `backend/data/test_set/`.

## Generation Time
Generating a single protein structure on CPU takes approximately **5–20 minutes**.
This is expected behavior — ProtComposer was designed for GPU hardware.

## License
This project is for academic/educational purposes.
Original model: [NVlabs/protcomposer](https://github.com/NVlabs/protcomposer) — NVIDIA License.
