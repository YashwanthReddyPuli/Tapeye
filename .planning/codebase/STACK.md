</System Prompt>
<Technology Stack>
**Analysis Date:** 2026-12-06

## Languages

**Primary:**
- Python 3.9+ (observed runtime: Python 3.12.10) - ML pipelines (`acoustic/`, `visual/`, `fusion/`), REST API (`backend/main.py`), Streamlit dashboard (`dashboard/`), CLI (`run_scan.py`), evaluation and verification scripts (`scripts/`).
- TypeScript `^5.4.2` - Next.js web frontend (`frontend/src/app/`, `frontend/src/components/`, `frontend/src/lib/`).

**Secondary:**
- CSS (Tailwind CSS) - Styling in `frontend/src/app/globals.css` and inline dark-theme CSS in `dashboard/utils.py`.
- JavaScript (CommonJS / ESM) - Build/tool configs (`frontend/postcss.config.js`, `frontend/postcss.config.mjs`, `frontend/tailwind.config.js`).

## Runtime

**Environment:**
- Python 3.12.10 (with `venv/` or `.venv/` virtual environment; `README.md` specifies Python 3.9+).
- Node.js `v24.11.0` (with `@types/node` `^20.11.25`).

**Package Manager:**
- `pip` - Python dependencies defined in `requirements.txt` (root/ML/Streamlit) and `backend/requirements.txt` (FastAPI service).
- `npm` `11.6.1` - Frontend dependencies defined in `frontend/package.json`.
- Lockfile: `frontend/package-lock.json` present; no Python lockfile (`requirements.txt` uses unpinned or `>=` constraints).

## Frameworks

**Core:**
- FastAPI `>=0.109.0` (`backend/requirements.txt`) - Async REST API server (`backend/main.py`) exposing `/`, `/api/scan`, and `/api/performance`.
- Uvicorn (`uvicorn[standard]>=0.27.0`) - ASGI server for FastAPI.
- Next.js `14.1.3` (`frontend/package.json`) with React `^18.2.0` and React DOM `^18.2.0` - App Router web frontend (`frontend/src/app/`).
- Streamlit `>=1.30.0` (`requirements.txt`) - Multi-page Python dashboard (`dashboard/app.py`, `dashboard/pages/1_Scan.py`, `dashboard/pages/2_Model_Performance.py`, `dashboard/pages/3_About.py`).

**Testing:**
- Custom Python verification scripts in `scripts/` (`scripts/verify_phase1.py` through `scripts/verify_phase5.py`, `scripts/verify_api.py`, `scripts/verify_dashboard.py`, `scripts/evaluate_system.py`) — no pytest/jest/vitest framework configured.

**Build/Dev:**
- Tailwind CSS `^3.4.1`, PostCSS `^8.4.35`, Autoprefixer `^10.4.18` (`frontend/package.json`).
- Next.js CLI (`next dev`, `next build`, `next start`, `next lint` in `frontend/package.json`).

## Key Dependencies

**ML & Signal Processing (Python):**
- `tensorflow` (`>=2.15.0` in `backend/requirements.txt`) - MobileNetV2 transfer learning visual classifier (`visual/train_classifier.py`, `visual/preprocess.py`, `visual/predict.py`).
- `scikit-learn` (`>=1.4.0` in `backend/requirements.txt`) - Acoustic classifiers (`SVC`, `RandomForestClassifier`, `GridSearchCV` in `acoustic/train_classifier.py`) and late-fusion meta-classifiers (`LogisticRegression`, `DecisionTreeClassifier` in `fusion/train_meta_classifier.py`).
- `librosa` (`>=1.0.0` in `backend/requirements.txt`) - Audio loading, 13-coefficient MFCCs, spectral centroid, zero-crossing rate, RMS energy (`acoustic/feature_extraction.py`).
- `opencv-python` (`>=4.9.0` in `backend/requirements.txt`) - Image decoding, BGR-to-RGB conversion, and resizing to 224x224 (`visual/preprocess.py`).
- `numpy` (`>=1.26.0`), `scipy` (`>=1.11.0`), `soundfile` (`>=0.12.1`), `pillow` (`>=10.2.0`), `joblib` (`>=1.3.2`) - Array math, FFT, audio/image I/O, and `.pkl` model serialization.
- `plotly` (`>=5.18.0` in `requirements.txt`), `matplotlib` (`>=3.8.0`), `jupyter` (`requirements.txt`) - Interactive dashboard charts (`dashboard/utils.py`), feature plots (`acoustic/visualize_features.py`), and notebooks (`notebooks/`).
- `python-multipart` (`>=0.0.9` in `backend/requirements.txt`) - Multipart form-data file uploads for `/api/scan` in `backend/main.py`.

**Frontend UI & Visualization (`frontend/package.json`):**
- Radix UI primitives (`@radix-ui/react-avatar`, `react-collapsible`, `react-dialog`, `react-dropdown-menu`, `react-icons`, `react-label`, `react-navigation-menu`, `react-scroll-area`, `react-separator`, `react-slot`) - Accessible UI primitives in `frontend/src/components/ui/`.
- `framer-motion` `^11.18.2` - Animations and transitions.
- `recharts` `^2.12.2` - Radar and probability charts (`frontend/src/components/ProbabilityRadarChart.tsx`).
- `@tsparticles/react` `^4.4.0` & `@tsparticles/slim` `^4.4.0` - Interactive particle canvas (`frontend/src/components/ParticleBackground.tsx`).
- `lucide-react` `^0.344.0` - Iconography.
- `clsx` `^2.1.0`, `tailwind-merge` `^2.2.1`, `class-variance-authority` `^0.7.1` - Utility class composition (`frontend/src/lib/utils.ts`).

## Configuration

**Environment:**
- No `.env` files detected in workspace; `.env` is listed in `.gitignore`.
- `TF_CPP_MIN_LOG_LEVEL` is set inline in Python entrypoints (`backend/main.py`, `fusion/predict.py`, `run_scan.py`, `visual/train_classifier.py`) to suppress TensorFlow C++ logs.
- Frontend API endpoint is hardcoded to `http://127.0.0.1:8000/api/scan` in `frontend/src/app/page.tsx`.

**Build:**
- `frontend/tsconfig.json` - TypeScript config (`strict: true`, `moduleResolution: "bundler"`, `@/*` -> `./src/*`).
- `frontend/tailwind.config.ts` & `frontend/tailwind.config.js` - Both Tailwind config files are present in `frontend/`.
- `frontend/postcss.config.mjs` & `frontend/postcss.config.js` - Both PostCSS config files are present in `frontend/`.
- `frontend/next-env.d.ts` - Next.js TypeScript ambient definitions (no `next.config.*` file present).

## Platform Requirements

**Development:**
- Python 3.9+ with `pip` and virtual environment (`requirements.txt` and/or `backend/requirements.txt`).
- Node.js + `npm` for `frontend/`.
- Local trained model artifacts in `models/` (`acoustic_classifier.pkl`, `visual_classifier.keras`, `fusion_classifier.pkl`) — `.pkl` and `.keras` binaries are gitignored (`.gitignore`).

**Production:**
- Not explicitly configured (no `Dockerfile`, `Procfile`, or cloud deployment manifest). Designed to run locally with Uvicorn (`backend/main.py`), Next.js (`frontend/`), or Streamlit (`dashboard/app.py`).

---

*Stack analysis: 2026-12-06*
