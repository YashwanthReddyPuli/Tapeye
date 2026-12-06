</Testing Patterns>
<Codebase Concerns>
**Analysis Date:** 2026-12-06

## Tech Debt

**Missing Trained Model Binaries & Sample Assets:**
- Issue: `.gitignore` excludes `*.wav`, `*.jpg`, `*.png`, `*.h5`, `*.pkl`, `*.pt`, and `*.keras` (with only `!data/sample_files/` whitelisted, which does not exist). As a result, `models/acoustic_classifier.pkl`, `models/visual_classifier.keras`, `models/fusion_classifier.pkl`, `data/raw/visual/`, `data/raw/acoustic/*.wav`, and `data/processed/*/dataset.pkl` are absent from the repository.
- Files: `.gitignore`, `models/`, `data/raw/`, `run_scan.py`, `backend/main.py`, `fusion/predict.py`
- Impact: Out-of-the-box inference via `POST /api/scan`, `run_scan.py`, and `dashboard/pages/1_Scan.py` fails with `FileNotFoundError` unless synthetic data generation (`scripts/create_sample_audio.py`, `scripts/create_sample_images.py`) and all three training pipelines are run first.
- Fix approach: Provide a setup/bootstrap script or host versioned model artifacts (e.g., Git LFS or release assets) and populate `data/sample_files/` as referenced in `.gitignore` and `README.md`.

**Hardcoded & Contradictory Performance Metrics:**
- Issue: Benchmark numbers are hardcoded in multiple places and contradict both each other and the actual evaluation output:
  - `models/system_evaluation_metrics.json` & `models/fusion_comparison_report.txt`: 3 test samples; Acoustic 66.67% (F1 0.5556), Visual 66.67% (F1 0.5556), Fused 100.0% (F1 1.0000).
  - `backend/main.py` (`GET /api/performance`, lines 113-119): returns hardcoded `{"status": "online", "accuracy": 94.2, "f1_score": 0.93}`.
  - `frontend/src/app/performance/page.tsx` (lines 49-78, 110-150): hardcodes `CONFUSION_MATRIX` (150 total samples), `fusedAccuracy = 94.2`, Acoustic 78.4%, Visual 81.8%, FDR `4.1%`, and latency numbers (`36.8 ms`) without fetching from `/api/performance`.
  - `README.md` (lines 191-197): reports Acoustic 84.6% precision / 83.8% F1, Visual 88.2% precision / 87.8% F1, Fused 95.4% precision / 95.1% F1, and `~48 ms` latency.
- Files: `backend/main.py`, `frontend/src/app/performance/page.tsx`, `models/system_evaluation_metrics.json`, `models/fusion_comparison_report.txt`, `README.md`
- Impact: UI and documentation present fabricated or stale metrics that do not reflect the trained models or `dashboard/pages/2_Model_Performance.py` (which reads `models/system_evaluation_metrics.json`).
- Fix approach: Have `GET /api/performance` read `models/system_evaluation_metrics.json` dynamically and update `frontend/src/app/performance/page.tsx` to fetch from `/api/performance` with a loading/empty state.

**Documentation vs. Code Mismatches:**
- Issue: Multiple API, stack, and UI claims diverge from implementation:
  - `README.md` (lines 175-180) documents a `telemetry` object (`acoustic_latency_ms`, `visual_latency_ms`, `fusion_latency_ms`, `total_latency_ms`) in `POST /api/scan` responses, which `backend/main.py` does not compute or return.
  - `README.md` badge (line 4) lists Next.js `14.2.35`, whereas `frontend/package.json` (line 28) pins `"next": "14.1.3"`.
  - `frontend/src/app/page.tsx` (line 16) `TRACE_LOGS` displays `"[SUCCESS] Late-Fusion SVM inference complete"` on a 320ms `setInterval`, even though `fusion/train_meta_classifier.py` and `models/fusion_comparison_report.txt` use Logistic Regression (not SVM) and the logs are simulated client-side.
  - `frontend/src/components/SensorIntakePanel.tsx` (line 101) hardcodes `"44.1kHz WAV"` in the file badge regardless of the uploaded file's actual sample rate, while `README.md` (line 48) specifies 22.05 kHz.
- Files: `README.md`, `backend/main.py`, `frontend/package.json`, `frontend/src/app/page.tsx`, `frontend/src/components/SensorIntakePanel.tsx`, `fusion/train_meta_classifier.py`
- Impact: Misleads developers and users about actual model types, API payload contracts, and audio preprocessing expectations.
- Fix approach: Align `README.md` and UI copy with actual `backend/main.py` and `fusion/train_meta_classifier.py` behavior, or implement real per-stage latency telemetry in `backend/main.py`.

**Duplicate & Orphaned Frontend Files:**
- Issue: Several unused components and duplicate configuration files remain in `frontend/`:
  - Unused components not imported anywhere in `frontend/src/`: `frontend/src/components/UploadZone.tsx`, `frontend/src/components/ResultsDashboard.tsx`, `frontend/src/components/SidebarNavigation.tsx`, `frontend/src/components/TopbarHeader.tsx`, `frontend/src/components/ProbabilityRadarChart.tsx`, `frontend/src/components/ui/beams-background.tsx`, `frontend/src/components/ui/sidebar.tsx`.
  - Duplicate config files: both `frontend/postcss.config.js` and `frontend/postcss.config.mjs` exist; both `frontend/tailwind.config.js` and `frontend/tailwind.config.ts` exist.
- Files: `frontend/src/components/`, `frontend/postcss.config.js`, `frontend/postcss.config.mjs`, `frontend/tailwind.config.js`, `frontend/tailwind.config.ts`
- Impact: Increases maintenance surface and risks conflicting PostCSS/Tailwind config resolution.
- Fix approach: Remove superseded components and consolidate to a single `postcss.config.mjs` and `tailwind.config.ts`.

**Split Python Dependency Manifests & Type Escapes:**
- Issue: Two separate Python requirement files exist (`requirements.txt` with unpinned versions + Streamlit/Plotly/Jupyter; `backend/requirements.txt` with FastAPI/Uvicorn/pinned lower bounds + `joblib`, missing from root `requirements.txt`). TypeScript files also use `any` in state/props (`frontend/src/app/page.tsx`, `frontend/src/components/DiagnosticResultsView.tsx`, `frontend/src/app/performance/page.tsx`).
- Files: `requirements.txt`, `backend/requirements.txt`, `frontend/src/app/page.tsx`, `frontend/src/components/DiagnosticResultsView.tsx`, `frontend/src/app/performance/page.tsx`
- Impact: Environments installed from root `requirements.txt` lack `fastapi`, `uvicorn`, `python-multipart`, and `joblib`; `any` types bypass compile-time API contract checks.
- Fix approach: Consolidate Python dependencies or document clear extras, and define shared TypeScript interfaces for `/api/scan` and `/api/performance` payloads.

## Known Bugs

**Hardcoded Localhost API URL in Frontend:**
- Symptoms: `POST /api/scan` fails from any non-local host or when backend runs on a different port/domain.
- Files: `frontend/src/app/page.tsx` (line 71)
- Trigger: Deploying `frontend/` or running `backend/main.py` on a non-`127.0.0.1:8000` origin.
- Workaround: None without editing `fetch("http://127.0.0.1:8000/api/scan")` or introducing `NEXT_PUBLIC_API_URL`.

**Browser Object URL Memory Leak:**
- Symptoms: `URL.createObjectURL(file)` is called in `handleAudioChange` and `handleImageChange`, but `URL.revokeObjectURL()` is never called when replacing files, resetting the scan, or unmounting.
- Files: `frontend/src/app/page.tsx` (lines 30-46, 94-102)
- Trigger: Repeatedly selecting or resetting audio/image files in a session.
- Workaround: Reload the browser tab.

**Temporary File Leak on Error in Streamlit Scanner:**
- Symptoms: `tmp_audio_path` and `tmp_image_path` created via `tempfile.NamedTemporaryFile(delete=False, ...)` are only removed at the end of the `try` block; any exception in `predict_final_verdict` or `generate_plotly_spectrogram` jumps to `except` and leaves files on disk.
- Files: `dashboard/pages/1_Scan.py` (lines 66-76, 177-181)
- Trigger: Running a scan with missing model binaries or corrupted audio/image input.
- Workaround: Manual OS temp directory cleanup.

**Silent Fallbacks & Missing Input Guards:**
- Symptoms:
  - `backend/main.py` (lines 72, 75) falls back to hardcoded `0.88` / `0.85` confidence if the predicted label is missing from `probabilities`.
  - `visual/predict.py` (lines 44-49) silently falls back to `["bad", "borderline", "good"]` if `data/processed/visual/dataset.pkl` is absent, which can misalign class indices if a model was trained with a different class order.
  - `acoustic/feature_extraction.py` (lines 28-33) performs `len(y) / sr` and `np.fft.rfft(y)` without checking for empty audio arrays (`len(y) == 0`).
- Files: `backend/main.py`, `visual/predict.py`, `acoustic/feature_extraction.py`
- Trigger: Uploading an empty `.wav` file or running visual inference without `dataset.pkl`.
- Workaround: None.

## Security Considerations

**Overly Permissive CORS Configuration:**
- Risk: `allow_origins=["*"]` combined with `allow_credentials=True` allows any origin to make cross-origin requests to the inference API.
- Files: `backend/main.py` (lines 24-30)
- Current mitigation: None.
- Recommendations: Restrict `allow_origins` via an environment variable (e.g., `ALLOWED_ORIGINS` defaulting to `http://localhost:3000`) and disable `allow_credentials` unless cookie/auth headers are used.

**Unbounded File Uploads & Missing Content Validation:**
- Risk: `POST /api/scan` streams arbitrary-sized `audio` and `image` uploads to disk via `shutil.copyfileobj` using client-supplied filename extensions (`os.path.splitext(audio.filename)[1]`), with no max file size limit or MIME/magic-byte validation.
- Files: `backend/main.py` (lines 40-58)
- Current mitigation: Temporary directory is cleaned up in `finally` (`shutil.rmtree(temp_dir, ignore_errors=True)`).
- Recommendations: Enforce maximum upload byte limits, validate allowed extensions/MIME types before writing to disk, and reject oversized or malformed files with HTTP 400/413.

**Internal Exception Exposure in HTTP 500 Responses:**
- Risk: `except Exception as e:` returns `detail=f"Inference execution failed: {str(e)}"`, exposing filesystem paths, library internals, and model locations to callers.
- Files: `backend/main.py` (lines 107-108)
- Current mitigation: None.
- Recommendations: Log full exception tracebacks server-side and return a generic error message to clients.

**HTML Interpolation with `unsafe_allow_html=True`:**
- Risk: Streamlit pages render HTML via `st.markdown(..., unsafe_allow_html=True)` with interpolated variables (`ac_label`, `vis_label`, `verdict_display`). While values currently come from model class names, any future user-supplied strings in those blocks would create XSS risk.
- Files: `dashboard/pages/1_Scan.py` (lines 94-154), `dashboard/pages/2_Model_Performance.py` (lines 27-34)
- Current mitigation: Values are derived from fixed class labels.
- Recommendations: Avoid `unsafe_allow_html=True` where native Streamlit components suffice, or escape interpolated strings with `html.escape`.

## Performance Bottlenecks

**Per-Request Model & Metadata Disk Reloading:**
- Problem: `POST /api/scan` reloads `models/acoustic_classifier.pkl` (`joblib.load` in `acoustic/predict.py`, line 44), `models/fusion_classifier.pkl` (`joblib.load` in `fusion/predict.py`, line 59), and `data/processed/visual/dataset.pkl` (`pickle.load` in `visual/predict.py`, line 46) on every single inference request. Only `visual_classifier.keras` is cached at module level (`_CACHED_VISUAL_MODEL`).
- Files: `acoustic/predict.py`, `fusion/predict.py`, `visual/predict.py`, `backend/main.py`
- Cause: Absence of module-level or FastAPI `lifespan` model caching for scikit-learn/pickle artifacts.
- Improvement path: Load and cache all three models and `class_names` once at FastAPI startup (`lifespan` context) or via module-level singletons.

**Blocking ML Inference in Async FastAPI Route:**
- Problem: `async def scan_produce` in `backend/main.py` (line 41) calls synchronous CPU/TF inference (`predict_final_verdict`) directly on the event loop thread.
- Files: `backend/main.py` (lines 40-63)
- Cause: Synchronous `librosa`, `scikit-learn`, and `tensorflow` calls inside an `async def` endpoint.
- Improvement path: Define `scan_produce` as a standard `def` route (so FastAPI runs it in its threadpool) or offload inference via `run_in_threadpool`.

## Fragile Areas

**Sample Rate Mismatch in Acoustic Pipeline:**
- Files: `acoustic/feature_extraction.py` (line 28)
- Why fragile: `librosa.load(audio_path, sr=None)` preserves whatever native sampling rate the `.wav` file has, rather than resampling to a fixed `22050` Hz. FFT bins and spectral features shift if user uploads are 44.1 kHz or 48 kHz while training samples are 22.05 kHz.
- Safe modification: Resample explicitly (`sr=22050`) in `extract_features` and retrain the acoustic classifier on resampled features.
- Test coverage: None for varying sample rates.

**Path Manipulation via `sys.path.insert(0, repo_root)`:**
- Files: `backend/main.py`, `fusion/predict.py`, `scripts/evaluate_system.py`, `dashboard/pages/1_Scan.py`, `dashboard/pages/2_Model_Performance.py`
- Why fragile: Modules rely on mutating `sys.path` at import time and relative default paths (`os.path.join("models", ...)`), which break if commands are invoked outside the repository root.
- Safe modification: Package the Python modules with `pyproject.toml` / editable install (`pip install -e .`) and resolve model/data paths relative to `repo_root` consistently.
- Test coverage: Minimal (`scripts/verify_phase*.py`).

## Scaling Limits

**Tiny Synthetic Dataset & Held-Out Test Set:**
- Current capacity: `data/raw/fusion_pairs.csv` contains 15 total paired samples (5 per class); `models/system_evaluation_metrics.json` evaluates on `test_samples: 3` (1 sample per class).
- Limit: `100%` test accuracy on 3 samples and `GridSearchCV` with `n_splits = max(2, min(3, min_samples))` in `acoustic/train_classifier.py` (line 32) cannot generalize to real-world produce variability.
- Scaling path: Collect labeled real-world produce tap recordings and surface images, expand cross-validation/stratified splits, and version datasets outside git.

## Test Coverage Gaps

**No Automated Unit, Integration, or Frontend Test Suite:**
- What's not tested: No `pytest`, `jest`, `vitest`, or `playwright` tests exist anywhere in the repo. `frontend/package.json` defines `dev`, `build`, `start`, and `lint` scripts, with no `test` script. Only manual verification scripts (`scripts/verify_phase1.py` through `scripts/verify_phase5.py`, `scripts/verify_api.py`, `scripts/verify_dashboard.py`) exist, and they depend on local servers or generated data/models.
- Files: `scripts/verify_phase1.py`, `scripts/verify_phase2.py`, `scripts/verify_phase3.py`, `scripts/verify_phase4.py`, `scripts/verify_phase5.py`, `scripts/verify_api.py`, `scripts/verify_dashboard.py`, `frontend/package.json`
- Risk: Regressions in API response shapes, feature extraction edge cases, UI state transitions, or model loading go undetected.
- Priority: High

---

*Concerns audit: 2026-12-06*
