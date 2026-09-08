/** Shared domain types for the DefectAI frontend. */

export type FeatureGroupId = "mccabe" | "halstead" | "code" | "operators";

export interface FeatureDefinition {
  /** Exact feature name expected by the trained Python pipeline. */
  name: string;
  /** Human readable label shown in the UI. */
  label: string;
  /** Short helper text describing the metric. */
  description: string;
  group: FeatureGroupId;
  minimum: number;
  maximum: number;
}

export interface FeatureMetadata {
  name: string;
  order: number;
  type: string;
  minimum: number;
  maximum: number;
}

export interface FeaturesResponse {
  success: boolean;
  features: FeatureMetadata[];
}

export interface HealthResponse {
  status: "ok" | "degraded" | string;
  model_loaded: boolean;
  detail?: string | null;
}

export interface ModelInfo {
  success: boolean;
  name: string;
  model_type: string;
  input_feature_count: number;
  target: string;
  scaler: string;
}

/** A single software module described by its raw metrics. */
export type FeatureVector = Record<string, number>;

export type PredictionLabel = "DEFECTIVE" | "NON-DEFECTIVE";
export type ConfidenceLevel = "High" | "Medium" | "Low";

export interface SinglePredictionResponse {
  success: boolean;
  prediction: PredictionLabel;
  label: string;
  defect_probability: number;
  defect_percentage: number;
  probability: number;
  confidence: ConfidenceLevel;
  model: string;
  explanation?: ShapContribution[];
}

export interface ShapContribution {
  feature: string;
  /** Signed SHAP value. Positive pushes toward DEFECTIVE. */
  impact: number;
}

export interface ShapExplanationResponse {
  success: boolean;
  explanation: ShapContribution[];
  message?: string;
}

export interface BulkPredictionRow {
  record: number | string;
  prediction: PredictionLabel;
  label: string;
  probability: number;
  percentage: number;
  confidence: ConfidenceLevel;
  /** Original input values echoed back by the backend, if provided. */
  input?: FeatureVector;
}

export interface BulkPredictionResponse {
  success: boolean;
  totalRecords: number;
  defective: number;
  nonDefective: number;
  defectivePercentage: number;
  nonDefectivePercentage: number;
  averageProbability: number;
  rows: BulkPredictionRow[];
  model: string;
}

export interface ModelMetric {
  model: string;
  accuracy: number;
  precision: number;
  recall: number;
  f1: number;
  rocAuc?: number;
  /** True when the numbers come from the published research paper. */
  reported?: boolean;
}

export interface FeatureImportanceItem {
  feature: string;
  importance: number;
}

export interface FeatureImportanceResponse {
  success: boolean;
  available: boolean;
  items: FeatureImportanceItem[];
}

export interface ApiValidationErrorItem {
  row?: number;
  feature: string;
  value: number | string;
  minimum?: number;
  maximum?: number;
  message?: string;
}

export interface ApiErrorDetail {
  type: string;
  message: string;
  feature?: string;
  value?: number | string;
  minimum?: number;
  maximum?: number;
  row?: number;
  errors?: ApiValidationErrorItem[];
}

export interface HistoryEntry {
  id: string;
  timestamp: string;
  type: "Single" | "Bulk";
  prediction: PredictionLabel | "MIXED";
  probability: number;
  model: string;
  details?: string;
}

export type RequestState = "idle" | "loading" | "success" | "error";
