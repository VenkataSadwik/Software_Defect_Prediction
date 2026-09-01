/**
 * ==========================================================================
 * MOCK / DEVELOPMENT DATA — NOT REAL MODEL OUTPUT
 * ==========================================================================
 * Everything in this file exists ONLY so the interface can be developed and
 * reviewed before the Python (FastAPI/Flask) ML backend is connected.
 *
 * These values are NOT predictions and NOT SHAP values produced by the
 * trained pipeline. Every consumer of this file surfaces a visible
 * "sample data" notice in the UI.
 *
 * DELETE THIS FILE (and the `USE_MOCKS` branch in `services/api.ts`)
 * once VITE_API_BASE_URL points at the real backend.
 * ==========================================================================
 */
import type { ModelMetric } from "@/types";

/**
 * Accuracy figures reported in the research paper for three models.
 * These are *reported research results*, not values computed by this app.
 * Precision / recall / F1 are intentionally left undefined where the paper
 * value is not available to us — the UI renders "Not reported".
 */
export const REPORTED_MODEL_ACCURACY: { model: string; accuracy: number }[] = [
  { model: "Random Forest", accuracy: 0.9661 },
  { model: "XGBoost", accuracy: 0.9588 },
  { model: "Gradient Boosting", accuracy: 0.9418 },
];

export const MODEL_NAMES = [
  "Logistic Regression",
  "Decision Tree",
  "Support Vector Machine",
  "Random Forest",
  "Gradient Boosting",
  "XGBoost",
];

/** Placeholder metric rows used only until GET /api/model/metrics responds. */
export const MOCK_MODEL_METRICS: ModelMetric[] = MODEL_NAMES.map((model) => {
  const reported = REPORTED_MODEL_ACCURACY.find((r) => r.model === model);
  return {
    model,
    accuracy: reported?.accuracy ?? Number.NaN,
    precision: Number.NaN,
    recall: Number.NaN,
    f1: Number.NaN,
    reported: Boolean(reported),
  };
});
