</Codebase Structure>
<Coding Conventions>
**Analysis Date:** 2026-12-06

## Naming Patterns

**Files:**
- Python ML modules, scripts, and backend: `snake_case.py` (e.g., `acoustic/feature_extraction.py`, `visual/dataset_builder.py`, `fusion/train_meta_classifier.py`, `scripts/verify_phase2.py`, `backend/main.py`)
- Streamlit multi-page files: `<index>_<Pascal_Snake>.py` (e.g., `dashboard/pages/1_Scan.py`, `dashboard/pages/2_Model_Performance.py`, `dashboard/pages/3_About.py`)
- Frontend React components: `PascalCase.tsx` (e.g., `frontend/src/components/SensorIntakePanel.tsx`, `frontend/src/components/DiagnosticResultsView.tsx`, `frontend/src/components/UploadZone.tsx`)
- Frontend shadcn/ui primitives and utilities: `kebab-case.tsx` or `camelCase.ts` (e.g., `frontend/src/components/ui/beams-background.tsx`, `frontend/src/components/ui/scroll-area.tsx`, `frontend/src/lib/utils.ts`)
- Next.js App Router pages: lowercase route folders with `page.tsx` and `layout.tsx` (`frontend/src/app/page.tsx`, `frontend/src/app/about/page.tsx`, `frontend/src/app/performance/page.tsx`)

**Functions:**
- Python functions: `snake_case` with verb-noun names (e.g., `extract_features`, `preprocess_image`, `predict_quality`, `predict_final_verdict`, `evaluate_full_system`, `scan_produce`)
- TypeScript/React components: `PascalCase` default exports (`export default function SensorIntakePanel(...)`, `export default function Home()`)
- TypeScript helpers and event handlers: `camelCase`, with event handlers prefixed with `handle` or `on` (`handleAudioDrop`, `handleImageChange`, `onAudioChange`, `runScan`, `resetScan`, `cn`)

**Variables:**
- Python local variables: `snake_case` (`repo_root`, `audio_path`, `feat_vector`, `meta_model`, `ac_probs`, `vis_probs`)
- Python module-level constants: `UPPER_SNAKE_CASE` only sparingly; path/env configuration uses `repo_root` and `os.environ["TF_CPP_MIN_LOG_LEVEL"]`
- TypeScript constants: `UPPER_SNAKE_CASE` for static arrays (`TRACE_LOGS` in `frontend/src/app/page.tsx`)
- TypeScript state/refs: `camelCase`, booleans prefixed with `is` or `can` (`isScanning`, `isDraggingAudio`, `canExecute`, `audioInputRef`)

**Types:**
- Python: built-in type hints and NumPy types on function signatures (`def extract_features(audio_path: str) -> dict:`, `def preprocess_image(image_path: str) -> np.ndarray:`)
- TypeScript: `interface` declarations with `<ComponentName>Props` naming (`UploadZoneProps` in `frontend/src/components/UploadZone.tsx`, `SensorIntakePanelProps` in `frontend/src/components/SensorIntakePanel.tsx`)

## Code Style

**Formatting:**
- Python: 4-space indentation, double quotes for strings, no automated formatter config (`black`/`ruff`/`flake8` not configured in repo)
- TypeScript/JSX: 2-space indentation, double quotes, semicolons enabled, trailing commas in multiline objects/arrays, no `.prettierrc` or `eslint.config.*` present (relies on `next lint` script in `frontend/package.json`)

**Linting:**
- Python: No linter configuration file detected
- Frontend: `npm run lint` (`next lint`) defined in `frontend/package.json`; TypeScript `strict: true` enforced in `frontend/tsconfig.json` (`target: "es5"`, `moduleResolution: "bundler"`, `noEmit: true`)

## Import Organization

**Python Order:**
1. Standard library imports (`os`, `sys`, `json`, `argparse`, `pickle`, `shutil`, `tempfile`, `subprocess`)
2. Repository root `sys.path` injection block when executed as standalone scripts or entrypoints (`backend/main.py`, `fusion/predict.py`, `dashboard/utils.py`, `scripts/verify_phase*.py`):
```python
repo_root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
if repo_root not in sys.path:
    sys.path.insert(0, repo_root)
```
3. Third-party ML/web imports (`numpy`, `librosa`, `cv2`, `tensorflow`, `joblib`, `fastapi`, `streamlit`)
4. Local package imports (`from acoustic.predict import predict_quality`, `from fusion.predict import predict_final_verdict`), occasionally wrapped in `try/except ModuleNotFoundError` for dual package/direct-script execution (`acoustic/predict.py`)

**TypeScript Order:**
1. `"use client";` directive at line 1 for interactive client components (`frontend/src/app/page.tsx`, `frontend/src/components/SensorIntakePanel.tsx`)
2. React / Next.js imports (`import React, { useRef, useState } from "react";`, `import type { Metadata } from "next";`)
3. Local component/utility imports via `@/` alias (`@/components/...`, `@/lib/utils`)
4. Icon and animation libraries (`lucide-react`, `framer-motion`)

**Path Aliases:**
- Frontend uses `@/*` mapped to `./src/*` in `frontend/tsconfig.json`
- Python scripts resolve paths relative to `repo_root` or current working directory via `os.path.join(...)`

## Error Handling

**Patterns:**
- ML library functions validate input file and model binary existence eagerly with `os.path.exists(...)` and raise `FileNotFoundError` or `ValueError` with actionable messages (`acoustic/feature_extraction.py`, `acoustic/predict.py`, `visual/preprocess.py`, `fusion/predict.py`, `scripts/evaluate_system.py`):
```python
if not os.path.exists(audio_path):
    raise FileNotFoundError(f"Audio file not found: {audio_path}")
if not os.path.exists(model_path):
    raise FileNotFoundError(f"Trained model not found at '{model_path}'. Run train_classifier.py first.")
```
- CLI entrypoint (`run_scan.py`) validates inputs and required model files before importing/running inference, printing `[TapEye Scanner Error]` / `[TapEye Processing Error]` banners and calling `sys.exit(1)` on failure
- FastAPI endpoints (`backend/main.py`) wrap upload handling + inference in `try/except/finally`, raising `HTTPException(status_code=500, detail=...)` on error and cleaning up temporary directories in `finally` with `shutil.rmtree(temp_dir, ignore_errors=True)`
- Frontend (`frontend/src/app/page.tsx`) wraps `fetch(...)` in `try/catch/finally`, checks `if (!response.ok)`, and stores user-facing messages in `errorMsg` state

## Logging

**Framework:** Standard `print()` in Python CLI/training/verification scripts; React state (`visibleLogs`) in frontend UI; no structured `logging` module configured.

**Patterns:**
- Suppress TensorFlow C++ logs at module import time using `os.environ["TF_CPP_MIN_LOG_LEVEL"] = "2"` (or `"3"` in `run_scan.py`, `backend/main.py`, `scripts/evaluate_system.py`, `scripts/verify_phase5.py`)
- Use numbered or bracketed status prefixes in CLI/verification output (`[TapEye Scanner Error]`, `[Phase 2 Verification Passed]`, `[SUCCESS]`, `[ERROR]`)

## Comments

**When to Comment:**
- Numbered step comments (`# 1. ...`, `# 2. ...`, `# 3. ...`) to outline pipeline stages inside functions (`run_scan.py`, `acoustic/feature_extraction.py`, `acoustic/predict.py`, `fusion/predict.py`, `scripts/verify_phase*.py`)
- Section banners in JSX (`{/* AUDIO INTAKE CARD */}`, `{/* SECTION HEADER */}` in `frontend/src/components/SensorIntakePanel.tsx`)

**JSDoc/TSDoc:**
- Python functions use triple-quoted docstrings with `Parameters:` and `Returns:` sections (`acoustic/feature_extraction.py`, `acoustic/predict.py`, `visual/preprocess.py`, `fusion/predict.py`)
- TypeScript components use `interface <Name>Props` for prop documentation rather than JSDoc blocks

## Function Design

**Size:** Pipeline functions are typically 30–100 lines, structured linearly by numbered steps.

**Parameters:**
- Python ML functions accept `str` paths with `os.path.join(...)` defaults for model/dataset artifacts (`model_path: str = os.path.join("models", "acoustic_classifier.pkl")`)
- React components destructure typed props in the function signature

**Return Values:**
- Python inference functions return plain `dict` payloads with consistent keys (`"predicted_class"`, `"probabilities"` for unimodal; `"final_verdict"`, `"fusion_confidence"`, `"fused_probabilities"`, `"acoustic_branch"`, `"visual_branch"` for fusion)
- All NumPy numeric outputs are explicitly cast to Python `float(...)` or `str(...)` and rounded (`round(float(...), 4)`) before returning so results are JSON-serializable

## Module Design

**Exports:**
- Python ML modules expose a primary library function (`extract_features`, `preprocess_image`, `predict_quality`, `predict_final_verdict`, `evaluate_full_system`) plus a `main()` CLI wrapper guarded by `if __name__ == "__main__":`
- React components use `export default function ...`; UI primitives in `frontend/src/components/ui/` use named exports

**Barrel Files:**
- Not used; imports reference module files directly (`@/components/SensorIntakePanel`, `from fusion.predict import predict_final_verdict`)

---

*Convention analysis: 2026-12-06*
