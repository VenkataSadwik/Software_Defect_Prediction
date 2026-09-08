"""FastAPI service for the saved PC1 defect-prediction pipeline.

Provides real inference with Explainable_Hyperparameter_Optimized_Ensemble_Software_Defect_Prediction,
StandardScaler, SHAP explainability, and feature validation across the 15 selected features.
"""
from __future__ import annotations

import csv
import io
import json
from pathlib import Path
from typing import Any

import joblib
import numpy as np
import pandas as pd
from fastapi import Body, FastAPI, File, HTTPException, Response, UploadFile
from fastapi.responses import JSONResponse
from fastapi.middleware.cors import CORSMiddleware


MODEL_DIR = Path(__file__).resolve().parent / "models"


def load_json(name: str) -> Any:
    with (MODEL_DIR / name).open(encoding="utf-8") as handle:
        return json.load(handle)


MODEL_INFO = load_json("model_info.json")
SELECTED_FEATURES: list[str] = load_json("selected_features.json")

# Public inference contract. Exactly the 15 selected features expected by the
# saved scaler and stacking estimator, in their persisted order.
PREDICTION_FEATURES = SELECTED_FEATURES
FEATURE_RANGES: dict[str, tuple[float, float]] = {
    "loc": (0, 602),
    "v(g)": (1, 136),
    "N": (1, 2785),
    "V": (0, 25942.69),
    "I": (0, 598.33),
    "E": (0, 4279633.01),
    "T": (0, 237757.40),
    "lOCode": (0, 600),
    "lOComment": (0, 159),
    "locCodeAndComment": (0, 48),
    "lOBlank": (0, 225),
    "uniq_Opnd": (0, 538),
    "total_Op": (1, 1641),
    "total_Opnd": (0, 1144),
    "branchCount": (1, 236),
}


def load_artifact(name: str) -> Any:
    try:
        return joblib.load(MODEL_DIR / name)
    except Exception as exc:  # pragma: no cover - depends on deployed artifacts
        raise RuntimeError(f"Could not load model artifact '{name}': {exc}") from exc


try:
    FEATURE_SELECTOR = load_artifact("feature_selector.joblib")
    SCALER = load_artifact("scaler.joblib")
    FINAL_MODEL = load_artifact("Explainable_Hyperparameter_Optimized_Ensemble_Software_Defect_Prediction")
    MODEL_LOAD_ERROR: str | None = None
except RuntimeError as error:
    FEATURE_SELECTOR = SCALER = FINAL_MODEL = None
    MODEL_LOAD_ERROR = str(error)


app = FastAPI(title="DefectAI Model Service", version="1.0.0")
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:3000",
        "http://localhost:5173",
        "http://localhost:8081",
        "http://127.0.0.1:3000",
        "http://127.0.0.1:5173",
        "http://127.0.0.1:8081",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


class ValidationErrorResponse(Exception):
    def __init__(self, error: dict[str, Any]):
        self.error = error


@app.exception_handler(ValidationErrorResponse)
async def validation_error_handler(_, exc: ValidationErrorResponse) -> JSONResponse:
    return JSONResponse(status_code=422, content={"success": False, "error": exc.error})


def require_model() -> None:
    if MODEL_LOAD_ERROR:
        raise HTTPException(status_code=503, detail=f"Model service is unavailable: {MODEL_LOAD_ERROR}")


def validated_frame(records: list[dict[str, Any]]) -> pd.DataFrame:
    if not records:
        raise HTTPException(status_code=422, detail="At least one software-module record is required.")

    is_single = len(records) == 1
    rows: list[dict[str, float]] = []
    bulk_range_errors: list[dict[str, Any]] = []

    for row_index, record in enumerate(records, start=1):
        missing = [feature for feature in PREDICTION_FEATURES if feature not in record]
        if missing:
            raise ValidationErrorResponse(
                {
                    "type": "MISSING_FEATURE",
                    "row": row_index if not is_single else None,
                    "message": f"Row {row_index} is missing required feature(s): {', '.join(missing)}."
                    if not is_single
                    else f"Missing required feature(s): {', '.join(missing)}.",
                }
            )

        parsed: dict[str, float] = {}
        for feature in PREDICTION_FEATURES:
            raw_val = record[feature]
            try:
                value = float(raw_val)
            except (TypeError, ValueError):
                raise ValidationErrorResponse(
                    {
                        "type": "INVALID_FEATURE_VALUE",
                        "row": row_index if not is_single else None,
                        "feature": feature,
                        "value": raw_val,
                        "message": f"Feature '{feature}' must be numeric.",
                    }
                ) from None

            if not np.isfinite(value):
                raise ValidationErrorResponse(
                    {
                        "type": "INVALID_FEATURE_VALUE",
                        "row": row_index if not is_single else None,
                        "feature": feature,
                        "value": value,
                        "message": f"Feature '{feature}' must be a finite number.",
                    }
                )

            minimum, maximum = FEATURE_RANGES[feature]
            if value < minimum or value > maximum:
                if is_single:
                    raise ValidationErrorResponse(
                        {
                            "type": "FEATURE_OUT_OF_RANGE",
                            "feature": feature,
                            "value": value,
                            "minimum": minimum,
                            "maximum": maximum,
                            "message": f"Feature '{feature}' is out of range. Allowed range: {minimum} to {maximum}.",
                        }
                    )
                else:
                    bulk_range_errors.append(
                        {
                            "row": row_index,
                            "feature": feature,
                            "value": value,
                            "minimum": minimum,
                            "maximum": maximum,
                        }
                    )
            parsed[feature] = value
        rows.append(parsed)

    if bulk_range_errors:
        raise ValidationErrorResponse(
            {
                "type": "FEATURE_OUT_OF_RANGE",
                "message": "One or more feature values are outside the allowed range.",
                "errors": bulk_range_errors,
            }
        )

    return pd.DataFrame(rows, columns=PREDICTION_FEATURES)


def score(frame: pd.DataFrame) -> tuple[np.ndarray, np.ndarray]:
    require_model()
    # Apply saved StandardScaler
    scaled = SCALER.transform(frame)
    # Apply Explainable_Hyperparameter_Optimized_Ensemble_Software_Defect_Prediction
    predictions = FINAL_MODEL.predict(scaled)
    probabilities = FINAL_MODEL.predict_proba(scaled)
    classes = list(FINAL_MODEL.classes_)
    try:
        defective_index = classes.index(1)
    except ValueError:
        raise HTTPException(status_code=500, detail="The model has no positive defect class (1).") from None
    return np.asarray(predictions), np.asarray(probabilities)[:, defective_index]


def metric_rows() -> list[dict[str, Any]]:
    rows: list[dict[str, Any]] = []
    for filename in ("model_comparison.csv", "final_model_comparison.csv"):
        path = MODEL_DIR / filename
        if not path.exists():
            continue
        with path.open(newline="", encoding="utf-8") as handle:
            for row in csv.DictReader(handle):
                rows.append(
                    {
                        "model": row["Model"],
                        "accuracy": float(row["Accuracy"]),
                        "precision": float(row["Precision"]),
                        "recall": float(row["Recall"]),
                        "f1": float(row["F1"]),
                        "rocAuc": float(row["ROC_AUC"]),
                        "reported": False,
                    }
                )
    return rows


@app.get("/api/health")
def health() -> dict[str, Any]:
    return {
        "status": "ok" if not MODEL_LOAD_ERROR else "degraded",
        "model_loaded": not bool(MODEL_LOAD_ERROR),
        "detail": MODEL_LOAD_ERROR,
    }


@app.get("/api/features")
def features() -> dict[str, Any]:
    return {
        "success": True,
        "features": [
            {
                "name": name,
                "order": index + 1,
                "type": "number",
                "minimum": FEATURE_RANGES[name][0],
                "maximum": FEATURE_RANGES[name][1],
            }
            for index, name in enumerate(PREDICTION_FEATURES)
        ],
    }


@app.get("/api/model/info")
def model_info() -> dict[str, Any]:
    return {
        "success": True,
        "name": "Explainable_Hyperparameter_Optimized_Ensemble_Software_Defect_Prediction",
        "model_type": MODEL_INFO.get("final_model", "Stacking Ensemble"),
        "input_feature_count": len(PREDICTION_FEATURES),
        "target": MODEL_INFO.get("target", "defects"),
        "scaler": "StandardScaler",
    }


@app.get("/api/model/feature-importance")
def feature_importance() -> dict[str, Any]:
    require_model()
    # In Stacking Ensemble, compute average feature importance across the base estimators
    estimators = getattr(FINAL_MODEL, "estimators_", [])
    base_importances = [
        getattr(est, "feature_importances_", None)
        for est in estimators
        if hasattr(est, "feature_importances_") and getattr(est, "feature_importances_", None) is not None
    ]
    if base_importances:
        avg_imp = np.mean(base_importances, axis=0)
        total = np.sum(avg_imp)
        normalized = avg_imp / total if total > 0 else avg_imp
        return {
            "success": True,
            "available": True,
            "items": [
                {"feature": name, "importance": float(val)}
                for name, val in zip(PREDICTION_FEATURES, normalized, strict=True)
            ],
        }
    return {"success": True, "available": False, "items": []}


@app.get("/api/model/metrics")
def model_metrics() -> list[dict[str, Any]]:
    return metric_rows()


@app.post("/api/predict")
async def predict(request: dict[str, Any] = Body(...)) -> dict[str, Any]:
    # Support both {"loc": 100, ...} and {"features": {"loc": 100, ...}}
    if "features" in request and isinstance(request["features"], dict):
        raw_features = request["features"]
    else:
        raw_features = request

    frame = validated_frame([raw_features])
    predictions, probabilities = score(frame)
    probability = float(probabilities[0])
    is_defective = bool(int(predictions[0]) == 1)

    return {
        "success": True,
        "prediction": is_defective,
        "label": "Defective" if is_defective else "Non-Defective",
        "defect_probability": probability,
        "defect_percentage": round(probability * 100, 2),
    }


def read_upload(file: UploadFile, payload: bytes) -> list[dict[str, Any]]:
    suffix = Path(file.filename or "").suffix.lower()
    try:
        if suffix == ".csv":
            df = pd.read_csv(io.BytesIO(payload))
            return df.to_dict(orient="records")
        if suffix == ".xlsx":
            df = pd.read_excel(io.BytesIO(payload))
            return df.to_dict(orient="records")
    except Exception as exc:
        raise HTTPException(status_code=422, detail=f"Could not read uploaded file: {exc}") from exc
    raise HTTPException(status_code=415, detail="Upload a CSV or XLSX file.")


@app.get("/api/predict/bulk/template")
def download_template() -> Response:
    """Downloadable sample CSV containing the exact 15 feature column headers."""
    csv_content = ",".join(PREDICTION_FEATURES) + "\n"
    return Response(
        content=csv_content,
        media_type="text/csv",
        headers={"Content-Disposition": 'attachment; filename="defect_prediction_template.csv"'},
    )


@app.post("/api/predict/bulk")
async def predict_bulk(file: UploadFile = File(...)) -> dict[str, Any]:
    records = read_upload(file, await file.read())
    frame = validated_frame(records)
    predictions, probabilities = score(frame)
    rows = [
        {
            "row": index + 1,
            "prediction": bool(int(prediction) == 1),
            "label": "Defective" if int(prediction) == 1 else "Non-Defective",
            "defect_probability": float(probability),
            "defect_percentage": round(float(probability) * 100, 2),
            "input": frame.iloc[index].to_dict(),
        }
        for index, (prediction, probability) in enumerate(zip(predictions, probabilities, strict=True))
    ]
    defective = sum(row["prediction"] for row in rows)
    total = len(rows)
    non_defective = total - defective

    return {
        "success": True,
        "total_records": total,
        "defective_count": defective,
        "non_defective_count": non_defective,
        "defective_percentage": round((defective / total) * 100, 2) if total > 0 else 0,
        "non_defective_percentage": round((non_defective / total) * 100, 2) if total > 0 else 0,
        "results": rows,
    }


@app.post("/api/explain")
async def explain(request: dict[str, Any] = Body(...)) -> dict[str, Any]:
    require_model()
    if "features" in request and isinstance(request["features"], dict):
        raw_features = request["features"]
    else:
        raw_features = request

    frame = validated_frame([raw_features])
    scaled = SCALER.transform(frame)

    try:
        import shap

        tree_estimators = [
            est for est in getattr(FINAL_MODEL, "estimators_", [])
            if hasattr(est, "feature_importances_")
        ]
        if not tree_estimators:
            return {
                "success": False,
                "explanation": [],
                "message": "Explainability data is currently unavailable for this model.",
            }

        all_shap_values = []
        for est in tree_estimators:
            explainer = shap.TreeExplainer(est)
            shap_out = explainer(scaled)
            vals = shap_out.values
            if vals.ndim == 3 and vals.shape[-1] >= 2:
                all_shap_values.append(vals[0, :, 1])
            elif vals.ndim == 2:
                all_shap_values.append(vals[0, :])
            else:
                all_shap_values.append(vals.flatten())

        mean_shap = np.mean(all_shap_values, axis=0)
        contributions = [
            {"feature": name, "impact": float(val)}
            for name, val in zip(PREDICTION_FEATURES, mean_shap, strict=True)
        ]
        return {
            "success": True,
            "explanation": contributions,
            "contributions": contributions,
        }
    except Exception as exc:
        return {
            "success": False,
            "explanation": [],
            "message": f"Explanation is currently unavailable: {exc}",
        }

