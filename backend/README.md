# DefectAI model service

This FastAPI service owns all prediction-time preprocessing. Clients send the
original 21 PC1 metrics; the service applies the saved feature selector,
scaler, and stacking model in that order.

## Required runtime

The supplied artifacts were serialized with **scikit-learn 1.6.1**. Use Python
3.12 (or another Python version supported by that scikit-learn release) and a
fresh virtual environment. Python 3.14 cannot install the required
scikit-learn version, and loading the artifacts with a newer version is unsafe.

```powershell
py -3.12 -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install -r requirements.txt
uvicorn app:app --reload --reload-exclude ".venv/*" --port 8000
```

Set the frontend environment variable before starting Vite:

```powershell
$env:VITE_API_BASE_URL = "http://localhost:8000"
```

Available endpoints: `GET /api/health`, `GET /api/model/features`, `GET
/api/model/metrics`, `POST /api/predict`, and `POST /api/predict/bulk`.

`POST /api/explain` intentionally returns 501 until a genuine SHAP explainer
is supplied for the saved ensemble; it never fabricates feature contributions.
