</Coding Conventions>
<Testing Patterns>
**Analysis Date:** 2026-12-06

## Test Framework

**Runner:**
- Python: No `pytest` or `unittest` suite; verification is implemented as standalone executable Python scripts using built-in `assert` statements and `subprocess`
- Frontend: No automated test runner (`jest`, `vitest`, `playwright`, or `cypress`) is configured in `frontend/package.json` (only `next lint` and `next build`)

**Assertion Library:**
- Python built-in `assert` statements with descriptive failure messages (`assert len(files) >= 3, f"Expected at least 3 feature files, found {len(files)}"`)

**Run Commands:**
```bash
python scripts/verify_phase1.py     # Verify acoustic feature extraction (.npz outputs)
python scripts/verify_phase2.py     # Verify acoustic dataset, training, and inference
python scripts/verify_phase3.py     # Verify visual preprocessing, dataset, training, and inference
python scripts/verify_phase4.py     # Verify fusion manifest, dataset, meta-classifier, and verdict
python scripts/verify_phase5.py     # Verify system evaluation and run_scan.py CLI
python scripts/verify_dashboard.py  # Verify Streamlit dashboard files and warmup utils
python scripts/verify_api.py        # Smoke-test running FastAPI server on localhost:8000
cd frontend && npm run lint         # Lint Next.js frontend
```

## Test File Organization

**Location:**
- All verification scripts are centralized in `scripts/`, separate from source packages (`acoustic/`, `visual/`, `fusion/`, `backend/`, `dashboard/`)

**Naming:**
- Phase pipeline verification scripts: `scripts/verify_phase1.py` through `scripts/verify_phase5.py`
- Component smoke tests: `scripts/verify_api.py`, `scripts/verify_dashboard.py`
- System benchmark script: `scripts/evaluate_system.py`

**Structure:**
```text
scripts/
├── verify_phase1.py      # Feature extraction output checks
├── verify_phase2.py      # Acoustic pipeline end-to-end
├── verify_phase3.py      # Visual pipeline end-to-end (short epochs)
├── verify_phase4.py      # Late-fusion pipeline end-to-end
├── verify_phase5.py      # CLI + evaluation suite end-to-end
├── verify_api.py         # Live HTTP checks against FastAPI
├── verify_dashboard.py   # Streamlit file existence + utils import checks
└── evaluate_system.py    # Held-out test set benchmark report generator
```

## Test Structure

**Suite Organization:**
Each verification script injects `repo_root` onto `sys.path`, defines a single `test_*` or `verify_*` function, and invokes it under `if __name__ == "__main__":` (example from `scripts/verify_phase2.py`):
```python
import os
import sys

# Ensure repository root is on sys.path
repo_root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
if repo_root not in sys.path:
    sys.path.insert(0, repo_root)

from acoustic.dataset_builder import build_dataset
from acoustic.train_classifier import train_and_evaluate
from acoustic.predict import predict_quality

def test_phase2_pipeline():
    dataset_path = os.path.join("data", "processed", "acoustic", "dataset.pkl")
    model_path = os.path.join("models", "acoustic_classifier.pkl")
    metrics_path = os.path.join("models", "acoustic_classifier_metrics.txt")

    # 1. Test dataset building
    dataset = build_dataset(output_path=dataset_path)
    assert os.path.exists(dataset_path), "Dataset pickle file missing"
    assert "X_train" in dataset and "y_train" in dataset, "Dataset dict keys missing"
    ...
    print("\n[Phase 2 Verification Passed] ...")

if __name__ == "__main__":
    test_phase2_pipeline()
```

**Patterns:**
- Setup: Suppress TensorFlow C++ logs (`os.environ["TF_CPP_MIN_LOG_LEVEL"] = "2"` or `"3"`) and resolve artifact paths relative to repo root
- Teardown: None; phase verification scripts write real dataset/model/report artifacts to `data/processed/` and `models/`
- Assertion pattern: Verify file creation (`os.path.exists`), dictionary keys, tensor/feature shapes (`proc_img.shape == (224, 224, 3)`, `dataset["X_train"].shape[1] == 6`), and probability normalization (`sum(res["probabilities"].values()) > 0.9` or `abs(sum(...) - 1.0) < 0.05`)

## Mocking

**Framework:** None (`unittest.mock` is not used).

**Patterns:**
- All verification scripts execute against real sample data, real model training/inference, and real filesystem artifacts
- `scripts/verify_phase3.py` reduces training cost by passing small epoch counts (`epochs_feature_extraction=2, epochs_fine_tune=1`) rather than mocking TensorFlow training
- `scripts/verify_api.py` sends real `multipart/form-data` HTTP requests via `urllib.request` to a live server at `http://localhost:8000`

**What to Mock:**
- Not applicable (no mocking framework in use)

**What NOT to Mock:**
- Feature extraction, model serialization, and inference pipelines are always exercised end-to-end

## Fixtures and Factories

**Test Data:**
- Sample raw inputs in `data/raw/acoustic/good_tap_1.wav` and `data/raw/visual/good/good_fruit_1.jpg` are referenced directly by `scripts/verify_phase2.py`, `scripts/verify_phase3.py`, `scripts/verify_phase4.py`, `scripts/verify_phase5.py`, and `scripts/verify_api.py`
- Synthetic/sample data generators live in `scripts/create_sample_audio.py`, `scripts/create_sample_images.py`, and `scripts/create_fusion_pairs.py`

**Location:**
- `data/raw/acoustic/` and `data/raw/visual/` for raw sample inputs
- `data/processed/` for generated `.npz` and `dataset.pkl` artifacts

## Coverage

**Requirements:** None enforced (no coverage tool configured).

**View Coverage:**
- Not applicable; model evaluation metrics on the held-out test set are generated by `scripts/evaluate_system.py` into `models/system_evaluation_report.txt` and `models/system_evaluation_metrics.json`

## Test Types

**Unit Tests:**
- Not separated from pipeline scripts; individual function checks (e.g., `preprocess_image` shape check in `scripts/verify_phase3.py`, `dashboard.utils` warmup check in `scripts/verify_dashboard.py`) are embedded in verification scripts

**Integration Tests:**
- `scripts/verify_phase1.py` through `scripts/verify_phase4.py` test multi-step ML pipelines (preprocessing -> dataset building -> training -> artifact saving -> inference)
- `scripts/verify_api.py` tests live FastAPI endpoints (`GET /api/performance`, `POST /api/scan`) using raw `urllib.request` multipart encoding (`encode_multipart_formdata`)

**E2E Tests:**
- `scripts/verify_phase5.py` exercises `evaluate_full_system()` and spawns `run_scan.py` via `subprocess.run` for both valid and missing-file error paths
- Frontend E2E/browser tests are not used

## Common Patterns

**CLI Subprocess Testing (`scripts/verify_phase5.py`):**
```python
python_exe = sys.executable
cmd = [python_exe, "run_scan.py", "--audio", audio_sample, "--image", image_sample]
res = subprocess.run(cmd, capture_output=True, text=True)

assert res.returncode == 0, f"run_scan.py failed with return code {res.returncode}. Stderr: {res.stderr}"
assert "FINAL VERDICT" in res.stdout, "run_scan.py output missing 'FINAL VERDICT'"
```

**Error Testing (`scripts/verify_phase5.py`):**
```python
cmd_err = [python_exe, "run_scan.py", "--audio", "non_existent.wav", "--image", image_sample]
res_err = subprocess.run(cmd_err, capture_output=True, text=True)

assert res_err.returncode != 0, "run_scan.py should exit with non-zero code on missing file"
assert "TapEye Scanner Error" in res_err.stdout or "TapEye Scanner Error" in res_err.stderr
```

**HTTP Multipart Smoke Testing (`scripts/verify_api.py`):**
- Uses standard-library `uuid` and `urllib.request` to construct `multipart/form-data` payloads without external HTTP client dependencies, printing `[SUCCESS]` or `[ERROR]` without raising/failing exit codes on connection errors.

---

*Testing analysis: 2026-12-06*
