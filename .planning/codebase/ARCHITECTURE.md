<!-- refreshed: 2026-12-06 -->
# Architecture

**Analysis Date:** 2026-12-06

## System Overview

```text
┌──────────────────────────────────────────────────────────────────────┐
│                         Presentation Layer                           │
├─────────────────────────┬────────────────────┬───────────────────────┤
│   Next.js Web Client    │  Streamlit Console │      CLI Scanner      │
│ `frontend/src/app/`     │ `dashboard/app.py` │     `run_scan.py`     │
└────────────┬────────────┴─────────┬──────────┴──────────┬────────────┘
             │ HTTP POST /api/scan  │ Direct Python       │ Direct Python
             ▼                      │ import              │ import
┌─────────────────────────┐         │                     │
│     FastAPI Service     │         │                     │
│    `backend/main.py`    │         │                     │
└────────────┬────────────┘         │                     │
             │                      ▼                     ▼
┌────────────┴─────────────────────────────────────────────────────────┐
│                    Late-Fusion Orchestrator                          │
│                        `fusion/predict.py`                           │
└──────────────────┬─────────────────────────────┬─────────────────────┘
                   │                             │
                   ▼                             ▼
┌─────────────────────────────────┐  ┌─────────────────────────────────┐
│     Acoustic Branch (DSP+ML)    │  │    Visual Branch (CNN/Keras)    │
│ `acoustic/feature_extraction.py`│  │     `visual/preprocess.py`      │
│ `acoustic/dataset_builder.py`   │  │     `visual/predict.py`         │
│ `acoustic/predict.py`           │  │                                 │
└──────────────────┬──────────────┘  └──────────────────┬──────────────┘
                   │                                    │
                   ▼                                    ▼
┌──────────────────────────────────────────────────────────────────────┐
│                  Model Artifacts & Evaluation Store                  │
│   `models/` (`*.pkl`, `*.keras`, `*_metrics.txt`, `*.json`)          │
│   `data/processed/` (`*.npz`, `dataset.pkl`)                         │
└──────────────────────────────────────────────────────────────────────┘
```

## Component Responsibilities

| Component | Responsibility | File |
|-----------|----------------|------|
| Next.js Web UI | Dual-file upload console, animated trace logs, radar/metric visualizations | `frontend/src/app/page.tsx` |
| FastAPI REST API | Multipart file ingestion (`POST /api/scan`), temp-file lifecycle, JSON formatting | `backend/main.py` |
| Streamlit Dashboard | Legacy/alternate multi-page Python UI for scanning, benchmarks, and docs | `dashboard/app.py` |
| CLI Scanner | Terminal-based dual-modal scan runner with ANSI verdict formatting or `--json` | `run_scan.py` |
| Late-Fusion Engine | Concatenates `[P_acoustic \|\| P_visual]` (6-dim) and runs meta-classifier | `fusion/predict.py` |
| Acoustic DSP & ML | Extracts FFT/MFCC/spectral features via Librosa, pools stats, runs SVM/RF | `acoustic/feature_extraction.py`, `acoustic/predict.py` |
| Visual CNN Branch | Resizes/normalizes 224x224 RGB images and runs MobileNetV2 Keras inference | `visual/preprocess.py`, `visual/predict.py` |
| Training Pipelines | Builds `.npz`/`.pkl` datasets and trains acoustic, visual, and fusion models | `acoustic/train_classifier.py`, `visual/train_classifier.py`, `fusion/train_meta_classifier.py` |
| System Evaluator | Compares Acoustic-Only, Visual-Only, and Late-Fusion metrics on test split | `scripts/evaluate_system.py` |

## Pattern Overview

**Overall:** Dual-Branch Late-Fusion ML Pipeline with Multi-Headed Presentation Layer

**Key Characteristics:**
- **Decoupled Unimodal Branches:** Acoustic (`acoustic/`) and Visual (`visual/`) pipelines are trained independently and only interact at probability-vector level (`[bad, borderline, good]`) inside `fusion/`.
- **Offline Training vs. Online Inference:** Feature extraction, dataset splitting, and model training run offline via standalone scripts; online inference reads serialized artifacts from `models/`.
- **Multi-Client Access:** Three frontends share the same `fusion/predict.py` core—Next.js (`frontend/`) communicates over HTTP via `backend/main.py`, while `dashboard/pages/1_Scan.py` and `run_scan.py` import `predict_final_verdict` directly in-process.

## Layers

**Presentation Layer:**
- Purpose: Accept `.wav` audio and `.jpg`/`.png` image inputs and render quality verdicts (`good`, `borderline`, `bad`) and probability breakdowns.
- Location: `frontend/src/`, `dashboard/`, `run_scan.py`
- Contains: React App Router pages (`frontend/src/app/`), glassmorphism UI components (`frontend/src/components/`), Streamlit pages (`dashboard/pages/`), and CLI argument parsing (`run_scan.py`).
- Depends on: `backend/main.py` (for Next.js via `http://127.0.0.1:8000/api/scan`) or `fusion/predict.py` (for Streamlit and CLI).
- Used by: End users.

**API Gateway Layer:**
- Purpose: Expose HTTP endpoints for web clients, handle multipart uploads, and map ML output dicts to frontend chart payloads.
- Location: `backend/main.py`
- Contains: FastAPI app, CORS middleware, `/api/scan`, `/api/performance`, and `/` health check.
- Depends on: `fusion/predict.py`
- Used by: `frontend/src/app/page.tsx`

**Fusion Orchestration Layer:**
- Purpose: Coordinate unimodal inference, align class probability vectors in fixed order `["bad", "borderline", "good"]`, and compute final verdict via meta-classifier.
- Location: `fusion/predict.py`, `fusion/build_fusion_dataset.py`, `fusion/train_meta_classifier.py`
- Contains: Probability concatenation (`np.concatenate([ac_probs, vis_probs])`) and Logistic Regression / Decision Tree meta-classification.
- Depends on: `acoustic/predict.py`, `visual/predict.py`, `models/fusion_classifier.pkl`
- Used by: `backend/main.py`, `dashboard/pages/1_Scan.py`, `run_scan.py`

**Unimodal ML & Feature Extraction Layer:**
- Purpose: Transform raw sensor files into calibrated 3-class probability distributions.
- Location: `acoustic/`, `visual/`
- Contains: Librosa DSP (`acoustic/feature_extraction.py`), statistical moment pooling (`acoustic/dataset_builder.py`), OpenCV/MobileNetV2 preprocessing (`visual/preprocess.py`), and model training/prediction scripts.
- Depends on: `data/raw/`, `data/processed/`, `models/`
- Used by: `fusion/`

## Data Flow

### Primary Request Path (Web Scan)

1. User selects `.wav` and image files in `frontend/src/components/SensorIntakePanel.tsx` and clicks execute in `frontend/src/app/page.tsx` (`runScan`, line 48).
2. `frontend/src/app/page.tsx` sends `FormData` (`audio`, `image`) via `POST http://127.0.0.1:8000/api/scan` (`frontend/src/app/page.tsx:71`).
3. `backend/main.py` (`scan_produce`, line 41) writes uploads to a `tempfile.mkdtemp()` directory and calls `predict_final_verdict(audio_path, image_path, model_path=...)` (`backend/main.py:62`).
4. `fusion/predict.py` invokes `predict_acoustic()` (`acoustic/predict.py:15`) and `predict_visual()` (`visual/predict.py:27`) sequentially.
5. `acoustic/predict.py` runs `extract_features()` (FFT, 13 MFCCs, spectral centroid, ZCR, RMS) and `aggregate_features()` (72-dim vector) then loads `models/acoustic_classifier.pkl` via `joblib.load`.
6. `visual/predict.py` runs `preprocess_image()` (224x224 RGB, `[-1, 1]` MobileNetV2 scaling), retrieves cached `models/visual_classifier.keras`, and predicts 3-class probabilities.
7. `fusion/predict.py` concatenates `[ac_probs, vis_probs]` into a `(1, 6)` array, loads `models/fusion_classifier.pkl`, and returns the verdict dict (`fusion/predict.py:78-84`).
8. `backend/main.py` formats `chart_data` for Recharts (`backend/main.py:77-96`), cleans up `temp_dir` in `finally` (`backend/main.py:111`), and returns JSON to `DiagnosticResultsView.tsx`.

### Offline Training Flow

1. Generate or place raw samples in `data/raw/acoustic/` (`labels.csv`) and `data/raw/visual/{bad,borderline,good}/`.
2. Run `acoustic/batch_extract.py` -> `acoustic/dataset_builder.py` -> `acoustic/train_classifier.py` to produce `models/acoustic_classifier.pkl`.
3. Run `visual/dataset_builder.py` -> `visual/train_classifier.py` to produce `models/visual_classifier.keras` and `data/processed/visual/dataset.pkl`.
4. Run `scripts/create_fusion_pairs.py` -> `fusion/build_fusion_dataset.py` -> `fusion/train_meta_classifier.py` to produce `models/fusion_classifier.pkl`.
5. Run `scripts/evaluate_system.py` to generate `models/system_evaluation_metrics.json` and `models/system_evaluation_report.txt`.

**State Management:**
- Frontend state is local React `useState` in `frontend/src/app/page.tsx` (files, preview URLs, trace logs, results, error banner).
- Streamlit state uses `st.session_state` / `st.cache_resource` patterns in `dashboard/`.
- Backend is stateless per request, except for the module-level visual model cache in `visual/predict.py`.

## Key Abstractions

**Standardized 3-Class Probability Contract:**
- Purpose: Decouple unimodal model architectures from the fusion meta-classifier.
- Examples: `acoustic/predict.py`, `visual/predict.py`, `fusion/predict.py`
- Pattern: Every branch returns `{"predicted_class": str, "probabilities": {"bad": float, "borderline": float, "good": float}}`. `acoustic/dataset_builder.py` normalizes legacy labels (`firm`->`good`, `ripe`->`borderline`, `overripe`->`bad`) via `LABEL_MAP`.

**Dual Import Fallback Pattern:**
- Purpose: Allow Python modules to run both as package imports from repo root and as standalone CLI scripts.
- Examples: `acoustic/predict.py:7-12`, `visual/predict.py:8-11`, `fusion/build_fusion_dataset.py:7-14`
- Pattern: `try: from <pkg>.<mod> import ... except ModuleNotFoundError: from <mod> import ...` or `sys.path.insert(0, repo_root)`.

## Entry Points

**FastAPI Backend:**
- Location: `backend/main.py` (`app`)
- Triggers: `uvicorn backend.main:app --host 127.0.0.1 --port 8000 --reload`
- Responsibilities: Serves `/api/scan` and `/api/performance` with CORS enabled.

**Next.js Frontend:**
- Location: `frontend/src/app/layout.tsx`, `frontend/src/app/page.tsx`
- Triggers: `npm run dev` / `npm run start` inside `frontend/`
- Responsibilities: Renders Scanner (`/`), Performance (`/performance`), and Architecture (`/about`) routes.

**CLI Scanner:**
- Location: `run_scan.py`
- Triggers: `python run_scan.py --audio <wav> --image <img> [--json]`
- Responsibilities: Validates files and model binaries, executes `predict_final_verdict`, prints dashboard or JSON.

**Streamlit Dashboard:**
- Location: `dashboard/app.py`
- Triggers: `streamlit run dashboard/app.py`
- Responsibilities: Checks model readiness via `dashboard/utils.py` and routes to `dashboard/pages/`.

## Architectural Constraints

- **Threading / Execution Model:** `backend/main.py` defines `async def scan_produce`, but `predict_final_verdict` runs synchronous CPU-bound Librosa/Scikit-learn/TensorFlow calls directly on the event loop thread.
- **Global State:** `visual/predict.py:15` holds a module-level singleton `_CACHED_VISUAL_MODEL = None`. `get_visual_model(model_path)` returns the cached instance without checking if `model_path` changed.
- **Working Directory Coupling:** CLI defaults and training scripts use relative paths (`os.path.join("models", ...)`, `os.path.join("data", ...)`), requiring execution from the repository root `d:\Tapeye-main`. `backend/main.py` and `fusion/predict.py` explicitly resolve `repo_root` for model paths.
- **Artifact Prerequisites:** Trained model binaries (`models/acoustic_classifier.pkl`, `models/visual_classifier.keras`, `models/fusion_classifier.pkl`) are gitignored/not committed and must be generated before inference.

## Anti-Patterns

### Hardcoded Metrics & Trace Logs in UI/API

**What happens:** `backend/main.py:114-119` (`GET /api/performance`) returns hardcoded `{"accuracy": 94.2, "f1_score": 0.93}`, `frontend/src/app/performance/page.tsx:49-78` renders hardcoded benchmark arrays (`CONFUSION_MATRIX`, `accuracyF1Data`, `latencyData`), and `frontend/src/app/page.tsx:9-17` displays simulated `TRACE_LOGS` on a 320ms timer rather than streaming real backend execution steps.
**Why it's wrong:** Reported accuracy/F1 and confusion matrices diverge from actual trained model metrics in `models/system_evaluation_metrics.json`.
**Do this instead:** Read and serve `models/system_evaluation_metrics.json` from `GET /api/performance` (similar to `dashboard/pages/2_Model_Performance.py`) and fetch it in `frontend/src/app/performance/page.tsx`.

### Repeated Disk Model Loading Per Request

**What happens:** `visual/predict.py:18-24` caches the Keras model in `_CACHED_VISUAL_MODEL`, whereas `acoustic/predict.py:44` and `fusion/predict.py:59` call `joblib.load(...)` on every single inference request.
**Why it's wrong:** Repeatedly deserializing `.pkl` files from disk adds unnecessary I/O latency to every `/api/scan` call.
**Do this instead:** Cache loaded `acoustic` and `fusion` `joblib` models at module level or in FastAPI `lifespan` state, keyed by `model_path`.

## Error Handling

**Strategy:** Fail-fast `FileNotFoundError` / `ValueError` in ML modules, caught at the boundary by HTTP 500 in FastAPI or `sys.exit(1)` in CLI.

**Patterns:**
- ML modules (`acoustic/feature_extraction.py`, `visual/preprocess.py`, `fusion/predict.py`) validate file existence up front and raise `FileNotFoundError`.
- `backend/main.py:107-111` wraps inference in `try/except/finally`, raising `HTTPException(status_code=500, ...)` on any failure while guaranteeing `shutil.rmtree(temp_dir, ignore_errors=True)` cleanup.
- `frontend/src/app/page.tsx:76-89` surfaces backend errors in an animated `errorMsg` banner.

## Cross-Cutting Concerns

**Logging:** `print()` statements in Python training/CLI scripts; TensorFlow C++ logs suppressed via `os.environ["TF_CPP_MIN_LOG_LEVEL"] = "2"` or `"3"`.
**Validation:** File existence checks in Python; file extension/selection checks in `SensorIntakePanel.tsx` and `UploadZone.tsx`.
**Authentication:** None (local single-tenant research/demo tool; `CORSMiddleware` in `backend/main.py:24-30` sets `allow_origins=["*"]`).

---

*Architecture analysis: 2026-12-06*
