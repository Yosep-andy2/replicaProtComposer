# Stop on any error
$ErrorActionPreference = "Stop"

Write-Host "=== ProtComposer Replica — Backend Environment Setup ===" -ForegroundColor Cyan

# 1. Create conda environment
Write-Host "`n[1/5] Creating conda environment 'protcomposer' with Python 3.10..." -ForegroundColor Yellow
conda create -n protcomposer python=3.10 -y

# 2. Activate it
Write-Host "`n[2/5] Activating environment..." -ForegroundColor Yellow
conda activate protcomposer

# 3. Install CPU-only PyTorch
Write-Host "`n[3/5] Installing CPU-only PyTorch 1.12.1..." -ForegroundColor Yellow
pip install torch==1.12.1 --index-url https://download.pytorch.org/whl/cpu

# 4. Install torch-scatter (CPU)
Write-Host "`n[4/5] Installing torch-scatter (CPU)..." -ForegroundColor Yellow
pip install torch-scatter -f https://data.pyg.org/whl/torch-1.12.1+cpu.html

# 5. Install remaining requirements
Write-Host "`n[5/5] Installing backend requirements..." -ForegroundColor Yellow
pip install -r requirements.txt

# Create required directories
New-Item -ItemType Directory -Force -Path "model_weights" | Out-Null
New-Item -ItemType Directory -Force -Path "results" | Out-Null
New-Item -ItemType Directory -Force -Path "data/test_set" | Out-Null

Write-Host "`n=== Setup complete! ===" -ForegroundColor Green
Write-Host "Next steps:" -ForegroundColor White
Write-Host "  1. Download checkpoints from https://github.com/NVlabs/protcomposer/tree/main/model_weights"
Write-Host "     -> Place them in: backend/model_weights/"
Write-Host "  2. Run the API server: uvicorn main:app --reload --port 8000"
