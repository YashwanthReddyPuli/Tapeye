# Codebase Structure

**Analysis Date:** 2026-12-06

## Directory Layout

```text
Tapeye-main/
├── acoustic/           # Acoustic DSP feature extraction, dataset building, SVM/RF training & inference
├── visual/             # Image preprocessing, MobileNetV2 transfer learning & inference
├── fusion/             # Late-fusion probability concatenation & meta-classifier training/inference
├── backend/            # FastAPI REST API wrapping fusion inference
├── frontend/           # Next.js 14 (App Router) + Tailwind CSS + Framer Motion web client
├── dashboard/          # Streamlit multi-page interactive dashboard (alternate Python UI)
├── scripts/            # Synthetic data generators, phase verification scripts, system evaluator
├── data/               # Raw sensor assets, CSV manifests, and processed .npz/.pkl datasets
├── models/             # Trained model binaries (generated) and evaluation metric reports
├── notebooks/          # Scratch/exploration directory (currently contains .gitkeep only)
├── run_scan.py         # Standalone CLI scanner entrypoint
├── requirements.txt    # Root Python dependencies
└── README.md           # Project overview, architecture diagram, and quickstart guide
```

## Directory Purposes

**`acoustic/`:**
- Purpose: Signal processing and classification of produce tap recordings (`.wav`).
- Contains: Librosa feature extraction, statistical pooling, GridSearchCV training (SVM/Random Forest), feature visualization, and single-file prediction.
- Key files: `acoustic/feature_extraction.py`, `acoustic/batch_extract.py`, `acoustic/dataset_builder.py`, `acoustic/train_classifier.py`, `acoustic/predict.py`, `acoustic/visualize_features.py`

**`visual/`:**
- Purpose: Computer vision pipeline for external produce surface inspection.
- Contains: OpenCV image resizing/normalization (`224x224x3`), image augmentation, two-phase MobileNetV2 training, and cached Keras inference.
- Key files: `visual/preprocess.py`, `visual/dataset_builder.py`, `visual/train_classifier.py`, `visual/predict.py`

**`fusion/`:**
- Purpose: Late-fusion meta-learning combining acoustic and visual class probability vectors.
- Contains: Paired dataset builder, Logistic Regression / Decision Tree meta-classifier trainer, and end-to-end `predict_final_verdict()` orchestrator.
- Key files: `fusion/build_fusion_dataset.py`, `fusion/train_meta_classifier.py`, `fusion/predict.py`

**`backend/`:**
- Purpose: HTTP API layer exposing dual-modal inference to the Next.js frontend.
- Contains: FastAPI application with `/`, `/api/scan`, and `/api/performance` routes plus backend-specific dependencies.
- Key files: `backend/main.py`, `backend/requirements.txt`

**`frontend/`:**
- Purpose: Primary web UI using Next.js 14 App Router and glassmorphism styling.
- Contains: App routes (`/`, `/performance`, `/about`), custom UI components, shadcn/ui primitives, Tailwind/TS configuration.
- Key files: `frontend/package.json`, `frontend/src/app/layout.tsx`, `frontend/src/app/page.tsx`, `frontend/src/app/performance/page.tsx`, `frontend/src/app/about/page.tsx`, `frontend/src/components/Sidenavbar.tsx`, `frontend/src/components/SensorIntakePanel.tsx`, `frontend/src/components/DiagnosticResultsView.tsx`, `frontend/src/components/ProbabilityRadarChart.tsx`, `frontend/src/components/ParticleBackground.tsx`

**`dashboard/`:**
- Purpose: Self-contained Python Streamlit dashboard for scanning and inspecting evaluation metrics.
- Contains: Entry app, shared Plotly/CSS/model-warmup utilities, and 3 numbered sub-pages.
- Key files: `dashboard/app.py`, `dashboard/utils.py`, `dashboard/pages/1_Scan.py`, `dashboard/pages/2_Model_Performance.py`, `dashboard/pages/3_About.py`

**`scripts/`:**
- Purpose: Synthetic sample generation, end-to-end evaluation, and phase-by-phase verification.
- Contains: Sample audio/image/pair generators, system evaluator, and `verify_phase1.py` through `verify_phase5.py`, `verify_api.py`, `verify_dashboard.py`.
- Key files: `scripts/create_sample_audio.py`, `scripts/create_sample_images.py`, `scripts/create_fusion_pairs.py`, `scripts/evaluate_system.py`, `scripts/verify_phase5.py`, `scripts/verify_api.py`

**`data/`:**
- Purpose: Storage for raw inputs, label manifests, and intermediate processed feature archives.
- Contains: `data/raw/acoustic/labels.csv`, `data/raw/fusion_pairs.csv`, and 18 `*_features.npz` files in `data/processed/acoustic/`.
- Key files: `data/raw/acoustic/labels.csv`, `data/raw/fusion_pairs.csv`

**`models/`:**
- Purpose: Storage for serialized classifiers and evaluation reports.
- Contains: Evaluation reports (`acoustic_classifier_metrics.txt`, `visual_classifier_metrics.txt`, `fusion_comparison_report.txt`, `system_evaluation_report.txt`, `system_evaluation_metrics.json`). Model binaries (`acoustic_classifier.pkl`, `visual_classifier.keras`, `fusion_classifier.pkl`) are generated here by training scripts.
- Key files: `models/system_evaluation_metrics.json`, `models/system_evaluation_report.txt`

## Key File Locations

**Entry Points:**
- `backend/main.py`: FastAPI server (`uvicorn backend.main:app --host 127.0.0.1 --port 8000`)
- `frontend/src/app/page.tsx`: Next.js Scanner UI (`/`)
- `dashboard/app.py`: Streamlit dashboard (`streamlit run dashboard/app.py`)
- `run_scan.py`: CLI scanner (`python run_scan.py --audio ... --image ...`)

**Configuration:**
- `requirements.txt`: Root Python ML/API/Streamlit dependencies
- `backend/requirements.txt`: Backend-scoped Python dependencies
- `frontend/package.json`: Node.js dependencies and Next.js scripts
- `frontend/tsconfig.json`, `frontend/tailwind.config.ts`, `frontend/postcss.config.mjs`: Frontend build/styling config

**Core Logic:**
- `fusion/predict.py`: `predict_final_verdict()` end-to-end multimodal inference
- `acoustic/feature_extraction.py`: `extract_features()` Librosa DSP pipeline
- `visual/preprocess.py`: `preprocess_image()` MobileNetV2 image preprocessing

**Testing & Verification:**
- `scripts/verify_phase1.py` .. `scripts/verify_phase5.py`: Stage-by-stage pipeline verification scripts
- `scripts/verify_api.py`, `scripts/verify_dashboard.py`: API and Streamlit smoke tests
- `scripts/evaluate_system.py`: Generates test-set comparison metrics

## Naming Conventions

**Files:**
- Python modules: `snake_case.py` (e.g., `feature_extraction.py`, `train_meta_classifier.py`)
- Streamlit pages: `<N>_Title_Case.py` (e.g., `1_Scan.py`, `2_Model_Performance.py`)
- React components: `PascalCase.tsx` (e.g., `SensorIntakePanel.tsx`, `DiagnosticResultsView.tsx`)
- shadcn/ui primitives: `kebab-case.tsx` in `frontend/src/components/ui/` (e.g., `beams-background.tsx`, `scroll-area.tsx`)
- Next.js App Router pages: `page.tsx` and `layout.tsx` inside route folders (`frontend/src/app/performance/page.tsx`)

**Directories:**
- Lowercase singular or domain-named (`acoustic/`, `visual/`, `fusion/`, `backend/`, `frontend/`, `dashboard/`, `scripts/`)
- Class-label image subdirectories: lowercase `bad/`, `borderline/`, `good/` under `data/raw/visual/`

## Where to Add New Code

**New Modality or Fusion Feature:**
- Modality package: Create a new top-level package (matching `acoustic/` and `visual/`) with `dataset_builder.py`, `train_classifier.py`, and `predict.py` returning `{"predicted_class": str, "probabilities": dict}`.
- Fusion integration: Wire the new modality's probability vector into `fusion/build_fusion_dataset.py` and `fusion/predict.py`.

**New API Endpoint:**
- Implementation: Add route handlers to `backend/main.py` (or split routers under `backend/` as the API grows).
- Verification: Add endpoint checks in `scripts/verify_api.py`.

**New Frontend Page or Component:**
- Page route: Create `frontend/src/app/<route>/page.tsx` and register navigation link in `frontend/src/components/Sidenavbar.tsx`.
- Domain component: Place in `frontend/src/components/<ComponentName>.tsx`.
- UI primitive: Place in `frontend/src/components/ui/<primitive>.tsx`.
- Note: `frontend/src/components/SidebarNavigation.tsx` and `frontend/src/components/ResultsDashboard.tsx` exist alongside the active `Sidenavbar.tsx` and `DiagnosticResultsView.tsx`; place new active UI work in the components imported by `frontend/src/app/`.

**Utilities & Scripts:**
- Python pipeline/verification scripts: `scripts/`
- Frontend utilities: `frontend/src/lib/utils.ts`
- Dashboard helpers: `dashboard/utils.py`

## Special Directories

**`data/processed/`:**
- Purpose: Stores extracted `.npz` acoustic feature archives and serialized `dataset.pkl` splits.
- Generated: Yes (by `acoustic/batch_extract.py`, `acoustic/dataset_builder.py`, `visual/dataset_builder.py`, `fusion/build_fusion_dataset.py`).
- Committed: Partially (`data/processed/acoustic/*.npz` are present; `dataset.pkl` files are generated locally).

**`models/`:**
- Purpose: Stores trained `.pkl`/`.keras` binaries and `.txt`/`.json` evaluation reports.
- Generated: Yes (by `*/train_*.py` and `scripts/evaluate_system.py`).
- Committed: Reports are committed; model binaries are excluded and must be generated locally.

**`notebooks/`:**
- Purpose: Reserved for exploratory Jupyter notebooks.
- Generated: No
- Committed: Placeholder `.gitkeep` only.

---

*Structure analysis: 2026-12-06*
