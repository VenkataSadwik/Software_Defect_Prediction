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
}

/** A single software module described by its raw (original) metrics. */
export type FeatureVector = Record<string, number>;

export type PredictionLabel = "DEFECTIVE" | "NON-DEFECTIVE";
export type ConfidenceLevel = "High" | "Medium" | "Low";

export interface SinglePredictionResponse {
  prediction: PredictionLabel;
  /** Probability of the module being defective, 0..1. */
  probability: number;
  confidence: ConfidenceLevel;
  model: string;
  /** Optional per-feature SHAP contributions returned by the backend. */
  explanation?: ShapContribution[];
}

export interface ShapContribution {
  feature: string;
  /** Signed SHAP value. Positive pushes toward DEFECTIVE. */
  impact: number;
}

export interface BulkPredictionRow {
  record: number | string;
  prediction: PredictionLabel;
  probability: number;
  confidence: ConfidenceLevel;
  /** Original input values echoed back by the backend, if provided. */
  input?: FeatureVector;
}

export interface BulkPredictionResponse {
  totalRecords: number;
  defective: number;
  nonDefective: number;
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
