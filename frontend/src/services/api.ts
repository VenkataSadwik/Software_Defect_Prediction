/**
 * API service layer.
 *
 * All backend communication lives here — components never build URLs.
 * Point VITE_API_BASE_URL at your Python (FastAPI / Flask) service, e.g.
 *   VITE_API_BASE_URL=http://localhost:8000
 *
 * Expected backend endpoints:
 *   POST /api/predict          -> single prediction
 *   POST /api/predict/bulk     -> bulk prediction (multipart file upload)
 *   GET  /api/model/metrics    -> evaluation metrics per model
 *   GET  /api/model/features   -> authoritative input feature list + importance
 *   POST /api/explain          -> SHAP explanation for a feature vector
 */
import type {
  BulkPredictionResponse,
  FeatureImportanceItem,
  FeatureVector,
  ModelMetric,
  ShapContribution,
  SinglePredictionResponse,
} from "@/types";

export const API_BASE_URL: string =
  (import.meta.env["VITE_API_BASE_URL"] as string | undefined)?.replace(/\/$/, "") ?? "";

/** True when no backend is configured — the UI then shows sample-data notices. */
export const IS_BACKEND_CONFIGURED = API_BASE_URL.length > 0;

const DEFAULT_TIMEOUT_MS = 30_000;

export class ApiError extends Error {
  status: number;
  kind: "network" | "timeout" | "http" | "not-configured" | "invalid";

  constructor(message: string, kind: ApiError["kind"], status = 0) {
    super(message);
    this.name = "ApiError";
    this.kind = kind;
    this.status = status;
  }
}

export const BACKEND_NOT_CONFIGURED_MESSAGE =
  "No ML backend is connected yet. Set VITE_API_BASE_URL to your Python model service to run real predictions.";

async function request<T>(
  path: string,
  init: RequestInit = {},
  timeoutMs = DEFAULT_TIMEOUT_MS,
): Promise<T> {
  if (!IS_BACKEND_CONFIGURED) {
    throw new ApiError(BACKEND_NOT_CONFIGURED_MESSAGE, "not-configured");
  }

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
      let detail = `Request failed with status ${response.status}`;
      try {
        const body = (await response.json()) as { detail?: string; message?: string };
        detail = body.detail ?? body.message ?? detail;
      } catch {
        /* non-JSON error body */
      }
      throw new ApiError(detail, "http", response.status);
    }

    return (await response.json()) as T;
  } catch (error) {
    if (error instanceof ApiError) throw error;
    if (error instanceof DOMException && error.name === "AbortError") {
      throw new ApiError("The request timed out. The model service did not respond.", "timeout");
    }
    throw new ApiError(
      "Could not reach the prediction service. Check that the ML backend is running.",
      "network",
    );
  } finally {
    clearTimeout(timer);
  }
}

/** POST /api/predict — sends the original input metrics for one module. */
export function predictSingle(features: FeatureVector): Promise<SinglePredictionResponse> {
  return request<SinglePredictionResponse>("/api/predict", {
    method: "POST",
    body: JSON.stringify({ features }),
  });
}

/** POST /api/predict/bulk — uploads a CSV/XLSX file of module records. */
export function predictBulk(
  file: File,
  timeoutMs = 120_000,
): Promise<BulkPredictionResponse> {
  const form = new FormData();
  form.append("file", file);
  return request<BulkPredictionResponse>("/api/predict/bulk", { method: "POST", body: form }, timeoutMs);
}

/** GET /api/model/metrics — evaluation metrics for each trained model. */
export function getModelMetrics(): Promise<ModelMetric[]> {
  return request<ModelMetric[]>("/api/model/metrics");
}

/**
 * GET /api/model/features — authoritative feature contract.
 * `inputFeatures` must be the exact ordered list the pipeline expects.
 */
export function getModelFeatures(): Promise<{
  inputFeatures: string[];
  selectedFeatures: string[];
  importance: FeatureImportanceItem[];
}> {
  return request("/api/model/features");
}

/** GET /api/model/features — importance only (convenience wrapper). */
export async function getFeatureImportance(): Promise<FeatureImportanceItem[]> {
  const data = await getModelFeatures();
  return data.importance ?? [];
}

/** POST /api/explain — SHAP contributions for one feature vector. */
export function getShapExplanation(features: FeatureVector): Promise<{
  contributions: ShapContribution[];
  baseValue?: number;
  summaryImageUrl?: string;
}> {
  return request("/api/explain", {
    method: "POST",
    body: JSON.stringify({ features }),
  });
}
