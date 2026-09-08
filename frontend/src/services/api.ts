/**
 * Centralized API Service Layer.
 *
 * All backend communication lives here. Components never build raw URLs.
 * Configured via VITE_API_BASE_URL (defaults to http://localhost:8000).
 *
 * Backend endpoints:
 *   GET  /api/health                  -> health check & model loaded status
 *   GET  /api/features                -> 15 selected features metadata with ranges
 *   GET  /api/model/info              -> model metadata, target, scaler
 *   GET  /api/model/metrics           -> candidate & final model evaluation metrics
 *   GET  /api/model/feature-importance -> real feature importance from ensemble
 *   POST /api/predict                 -> single module prediction
 *   POST /api/predict/bulk            -> batch module prediction (CSV/XLSX)
 *   GET  /api/predict/bulk/template   -> sample CSV template download
 *   POST /api/explain                 -> real SHAP explanations for a feature vector
 */
import type {
  ApiErrorDetail,
  BulkPredictionResponse,
  FeatureImportanceItem,
  FeatureImportanceResponse,
  FeaturesResponse,
  FeatureVector,
  HealthResponse,
  ModelInfo,
  ModelMetric,
  ShapContribution,
  ShapExplanationResponse,
  SinglePredictionResponse,
} from "@/types";

export const API_BASE_URL: string =
  (import.meta.env["VITE_API_BASE_URL"] as string | undefined)?.replace(/\/$/, "") ||
  "http://localhost:8000";

const DEFAULT_TIMEOUT_MS = 30_000;

export type ApiErrorKind = "network" | "timeout" | "http" | "validation" | "invalid";

export class ApiError extends Error {
  status: number;
  kind: ApiErrorKind;
  detail?: ApiErrorDetail | undefined;
  errorType?: string | undefined;

  constructor(
    message: string,
    kind: ApiErrorKind,
    status = 0,
    detail?: ApiErrorDetail,
    errorType?: string,
  ) {
    super(message);
    this.name = "ApiError";
    this.kind = kind;
    this.status = status;
    this.detail = detail;
    this.errorType = errorType || detail?.type;
  }
}

/** Centralized HTTP request helper with robust timeout and error translation. */
async function request<T>(
  path: string,
  init: RequestInit = {},
  timeoutMs = DEFAULT_TIMEOUT_MS,
): Promise<T> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const response = await fetch(`${API_BASE_URL}${path}`, {
      ...init,
      signal: controller.signal,
      headers: {
        Accept: "application/json",
        ...(init.body instanceof FormData ? {} : { "Content-Type": "application/json" }),
        ...(init.headers ?? {}),
      },
    });

    if (!response.ok) {
      let message = `Request failed with status ${response.status}`;
      let errorDetail: ApiErrorDetail | undefined;
      let errorType: string | undefined;

      try {
        const body = (await response.json()) as {
          detail?: string | ApiErrorDetail;
          message?: string;
          error?: ApiErrorDetail;
          success?: boolean;
        };

        if (body.error) {
          errorDetail = body.error;
          errorType = body.error.type;
          message = body.error.message || message;
        } else if (typeof body.detail === "object" && body.detail !== null) {
          errorDetail = body.detail as ApiErrorDetail;
          errorType = errorDetail.type;
          message = errorDetail.message || message;
        } else if (typeof body.detail === "string") {
          message = body.detail;
        } else if (body.message) {
          message = body.message;
        }
      } catch {
        /* Non-JSON response body */
      }

      const kind: ApiErrorKind = response.status === 422 ? "validation" : "http";
      throw new ApiError(message, kind, response.status, errorDetail, errorType);
    }

    return (await response.json()) as T;
  } catch (error) {
    if (error instanceof ApiError) throw error;
    if (error instanceof DOMException && error.name === "AbortError") {
      throw new ApiError("The request timed out. The prediction service did not respond in time.", "timeout");
    }
    throw new ApiError(
      "Unable to connect to the prediction server. Please make sure the ML backend is running.",
      "network",
    );
  } finally {
    clearTimeout(timer);
  }
}

/** Calculate human-readable confidence label based on distance from decision boundary (0.5). */
function computeConfidence(probability: number): "High" | "Medium" | "Low" {
  const diff = Math.abs(probability - 0.5);
  if (diff >= 0.35) return "High";
  if (diff >= 0.15) return "Medium";
  return "Low";
}

/** GET /api/health — Checks backend status and whether model is loaded. */
export async function checkHealth(): Promise<HealthResponse> {
  return request<HealthResponse>("/api/health");
}

/** GET /api/features — Retrieves authoritative 15 selected features metadata and ranges. */
export async function getFeatures(): Promise<FeaturesResponse> {
  return request<FeaturesResponse>("/api/features");
}

/** Alias for backward compatibility. */
export async function getModelFeatures() {
  const resp = await getFeatures();
  return {
    inputFeatures: resp.features.map((f) => f.name),
    selectedFeatures: resp.features.map((f) => f.name),
    importance: [],
  };
}

/** GET /api/model/info — Model metadata, Stacking Ensemble type, scaler info. */
export async function getModelInfo(): Promise<ModelInfo> {
  return request<ModelInfo>("/api/model/info");
}

/** GET /api/model/metrics — Evaluation metrics across all candidate and ensemble models. */
export async function getModelMetrics(): Promise<ModelMetric[]> {
  return request<ModelMetric[]>("/api/model/metrics");
}

/** GET /api/model/feature-importance — Real feature importance derived from ensemble estimators. */
export async function getFeatureImportance(): Promise<FeatureImportanceItem[]> {
  try {
    const data = await request<FeatureImportanceResponse>("/api/model/feature-importance");
    if (data.success && data.available && Array.isArray(data.items)) {
      return data.items;
    }
    return [];
  } catch {
    return [];
  }
}

/** POST /api/predict — Sends the exact 15 feature metrics for one software module. */
export async function predictSingle(features: FeatureVector): Promise<SinglePredictionResponse> {
  const data = await request<{
    success: boolean;
    prediction: boolean;
    label: string;
    defect_probability: number;
    defect_percentage: number;
  }>("/api/predict", {
    method: "POST",
    body: JSON.stringify(features),
  });

  if (
    !data.success ||
    typeof data.prediction !== "boolean" ||
    !Number.isFinite(data.defect_probability)
  ) {
    throw new ApiError("Unexpected response from prediction server.", "invalid");
  }

  const probability = data.defect_probability;
  const isDefective = data.prediction;

  return {
    success: true,
    prediction: isDefective ? "DEFECTIVE" : "NON-DEFECTIVE",
    label: data.label || (isDefective ? "Defective" : "Non-Defective"),
    defect_probability: probability,
    defect_percentage: data.defect_percentage ?? roundToTwo(probability * 100),
    probability,
    confidence: computeConfidence(probability),
    model: "Explainable Stacking Ensemble",
  };
}

/** POST /api/predict/bulk — Uploads a CSV/XLSX file of module records for batch prediction. */
export async function predictBulk(
  file: File,
  timeoutMs = 180_000,
): Promise<BulkPredictionResponse> {
  const form = new FormData();
  form.append("file", file);

  const data = await request<{
    success: boolean;
    total_records: number;
    defective_count: number;
    non_defective_count: number;
    defective_percentage: number;
    non_defective_percentage: number;
    results: {
      row: number;
      prediction: boolean;
      label: string;
      defect_probability: number;
      defect_percentage: number;
      input?: FeatureVector;
    }[];
  }>("/api/predict/bulk", { method: "POST", body: form }, timeoutMs);

  if (!data.success || !Array.isArray(data.results)) {
    throw new ApiError("Unexpected response from prediction server.", "invalid");
  }

  const rows = data.results.map((row) => {
    const isDefective = Boolean(row.prediction);
    const prob = Number(row.defect_probability);
    return {
      record: row.row,
      prediction: (isDefective ? "DEFECTIVE" : "NON-DEFECTIVE") as "DEFECTIVE" | "NON-DEFECTIVE",
      label: row.label || (isDefective ? "Defective" : "Non-Defective"),
      probability: prob,
      percentage: row.defect_percentage ?? roundToTwo(prob * 100),
      confidence: computeConfidence(prob),
      input: row.input,
    };
  });

  const total = data.total_records || rows.length;
  const defective = data.defective_count ?? rows.filter((r) => r.prediction === "DEFECTIVE").length;
  const nonDefective = data.non_defective_count ?? total - defective;
  const avgProb =
    rows.reduce((sum, r) => sum + r.probability, 0) / Math.max(rows.length, 1);

  return {
    success: true,
    totalRecords: total,
    defective,
    nonDefective,
    defectivePercentage: data.defective_percentage ?? roundToTwo((defective / total) * 100),
    nonDefectivePercentage:
      data.non_defective_percentage ?? roundToTwo((nonDefective / total) * 100),
    averageProbability: avgProb,
    rows,
    model: "Explainable Stacking Ensemble",
  };
}

/** POST /api/explain — Computes real SHAP contributions for a single feature vector. */
export async function explainPrediction(features: FeatureVector): Promise<ShapContribution[]> {
  const data = await request<ShapExplanationResponse>("/api/explain", {
    method: "POST",
    body: JSON.stringify(features),
  });

  if (!data.success) {
    throw new ApiError(data.message || "Explanation is currently unavailable.", "http");
  }
  return data.explanation ?? [];
}

/** Alias for backward compatibility. */
export async function getShapExplanation(features: FeatureVector): Promise<{
  contributions: ShapContribution[];
}> {
  const contributions = await explainPrediction(features);
  return { contributions };
}

/** URL for downloading sample CSV template with the exact 15 headers. */
export function getBulkTemplateUrl(): string {
  return `${API_BASE_URL}/api/predict/bulk/template`;
}

function roundToTwo(val: number): number {
  return Math.round(val * 100) / 100;
}
