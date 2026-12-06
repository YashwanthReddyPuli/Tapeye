</Technology Stack>
<External Integrations>
**Analysis Date:** 2026-12-06

## APIs & External Services

**Pretrained Model Weights (TensorFlow/Keras):**
- Keras ImageNet weights for `MobileNetV2` (`weights="imagenet"` in `visual/train_classifier.py`) - Downloaded and cached locally by TensorFlow/Keras during training if not already cached.
  - SDK/Client: `tensorflow` (`tf.keras.applications.MobileNetV2`)
  - Auth: None (publicly hosted Keras model weights)

**Static Web Assets / CDNs:**
- Google Fonts (`Inter`, `JetBrains Mono`, `Newsreader`) imported via CSS `@import url(...)` in `frontend/src/app/globals.css`.
- Icons8 icon image (`https://img.icons8.com/color/96/apple-cut.png`) loaded in `dashboard/app.py`.

**Internal Service-to-Service API:**
- Frontend (`frontend/src/app/page.tsx`) calls the local FastAPI backend via `fetch("http://127.0.0.1:8000/api/scan", ...)` using `multipart/form-data`.

## Data Storage

**Databases:**
- None (no SQL/NoSQL database or ORM).

**File Storage:**
- Local filesystem only:
  - Raw audio and visual datasets in `data/raw/` and `data/raw/fusion_pairs.csv`.
  - Processed feature datasets stored as Python pickle files in `data/processed/` (`dataset.pkl`).
  - Trained model binaries stored in `models/` (`acoustic_classifier.pkl`, `visual_classifier.keras`, `fusion_classifier.pkl`) and evaluation reports in `models/*.txt` and `models/system_evaluation_metrics.json`.
  - Temporary per-request upload directories created via `tempfile.mkdtemp()` and cleaned up in `finally` via `shutil.rmtree()` in `backend/main.py`.

**Caching:**
- None (models are loaded from disk per inference call in `fusion/predict.py`, `acoustic/predict.py`, and `visual/predict.py`).

## Authentication & Identity

**Auth Provider:**
- None. All FastAPI endpoints (`/`, `/api/scan`, `/api/performance` in `backend/main.py`) are unauthenticated, and CORS is configured with `allow_origins=["*"]`.

## Monitoring & Observability

**Error Tracking:**
- None.

**Logs:**
- Standard stdout/stderr console output and FastAPI `HTTPException(status_code=500, ...)` responses (`backend/main.py`).

## CI/CD & Deployment

**Hosting:**
- Local execution only (no cloud platform config detected).

**CI Pipeline:**
- None (no `.github/workflows/` or CI config detected).

## Environment Configuration

**Required env vars:**
- None required by application code.

**Secrets location:**
- Not applicable (no `.env` file present; `.env` is listed in `.gitignore`).

## Webhooks & Callbacks

**Incoming:**
- None.

**Outgoing:**
- None.

---

*Integration audit: 2026-12-06*
