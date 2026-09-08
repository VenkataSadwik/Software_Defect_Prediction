import { createFileRoute, Link } from "@tanstack/react-router";
import { useCallback, useEffect, useState } from "react";
import { AlertCircle, Cpu, Database, Gauge, Layers, RefreshCw, ShieldCheck } from "lucide-react";
import { PageHeader } from "@/components/common/PageHeader";
import { ErrorState, LoadingState } from "@/components/common/States";
import {
  FeatureImportanceChart,
  ModelComparisonChart,
  ShapExplanation,
} from "@/components/insights/Charts";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  ApiError,
  checkHealth,
  getFeatureImportance,
  getModelInfo,
  getModelMetrics,
} from "@/services/api";
import { formatPercent } from "@/utils/format";
import type { FeatureImportanceItem, ModelInfo, ModelMetric } from "@/types";

export const Route = createFileRoute("/insights")({
  head: () => ({
    meta: [
      { title: "Model Insights & Explainability — DefectAI" },
      {
        name: "description",
        content:
          "SHAP explanations, feature importance and a comparison of machine learning models for software defect prediction.",
      },
      { property: "og:title", content: "Model Insights & Explainability — DefectAI" },
      {
        property: "og:description",
        content:
          "See which software metrics drive defect risk and how candidate and ensemble models compare.",
      },
    ],
  }),
  component: Insights,
});

function cellValue(value: number) {
  return Number.isFinite(value) ? formatPercent(value, 2) : "Not reported";
}

function Insights() {
  const [modelInfo, setModelInfo] = useState<ModelInfo | null>(null);
  const [importance, setImportance] = useState<FeatureImportanceItem[]>([]);
  const [metrics, setMetrics] = useState<ModelMetric[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [backendAvailable, setBackendAvailable] = useState<boolean | null>(null);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const health = await checkHealth();
      if (health.status !== "ok" || !health.model_loaded) {
        setBackendAvailable(false);
        setLoading(false);
        return;
      }
      setBackendAvailable(true);

      const [info, imp, met] = await Promise.all([
        getModelInfo().catch(() => null),
        getFeatureImportance().catch(() => []),
        getModelMetrics().catch(() => []),
      ]);

      if (info) setModelInfo(info);
      setImportance(imp);
      setMetrics(met);
    } catch (err: unknown) {
      setBackendAvailable(false);
      setError(err instanceof ApiError ? err.message : "Could not load model insights.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  return (
    <>
      <PageHeader
        eyebrow="Explainability"
        title="Model Insights & Explainability"
        subtitle="Live model metadata, feature importance derived from the trained Stacking Ensemble, and comparative performance metrics across all models."
        actions={
          <Button asChild variant="outline">
            <Link to="/predict">Run a prediction</Link>
          </Button>
        }
      />

      <div className="mx-auto max-w-7xl space-y-12 px-4 py-12 sm:px-6 lg:px-8">
        {backendAvailable === false && !loading ? (
          <Alert variant="destructive" className="border-destructive/40 bg-destructive/10">
            <AlertCircle className="size-5" />
            <AlertTitle className="font-semibold">Backend unavailable</AlertTitle>
            <AlertDescription className="mt-1 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <span>
                Unable to reach the ML backend server at{" "}
                <code className="rounded bg-destructive/20 px-1 py-0.5 font-mono text-xs">
                  http://localhost:8000
                </code>
                . Please start the prediction server to fetch live model insights and metrics.
              </span>
              <Button
                variant="outline"
                size="sm"
                className="shrink-0 bg-background"
                onClick={loadData}
              >
                <RefreshCw className="mr-2 size-3.5" />
                Try Again
              </Button>
            </AlertDescription>
          </Alert>
        ) : null}

        {error ? <ErrorState message={error} onRetry={loadData} /> : null}

        {/* Model Information Overview */}
        <section className="space-y-4">
          <div>
            <h2 className="text-xl font-semibold tracking-tight">Active Model Architecture</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Trained model details retrieved live from{" "}
              <code className="font-mono text-xs">GET /api/model/info</code>.
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="surface-card flex items-start gap-3.5 p-5">
              <ShieldCheck className="mt-0.5 size-5 shrink-0 text-primary" />
              <div className="min-w-0">
                <p className="text-xs uppercase tracking-wider text-muted-foreground">Model Type</p>
                <p className="mt-1 truncate font-semibold text-foreground">
                  {modelInfo?.model_type || "Stacking Ensemble"}
                </p>
                <p className="mt-0.5 text-xs text-muted-foreground">RF + GB + XGBoost + Logistic Meta</p>
              </div>
            </div>

            <div className="surface-card flex items-start gap-3.5 p-5">
              <Gauge className="mt-0.5 size-5 shrink-0 text-primary" />
              <div className="min-w-0">
                <p className="text-xs uppercase tracking-wider text-muted-foreground">Input Features</p>
                <p className="mt-1 font-semibold text-foreground">
                  {modelInfo?.input_feature_count || 15} Selected Features
                </p>
                <p className="mt-0.5 text-xs text-muted-foreground">Preprocessed &amp; range-checked</p>
              </div>
            </div>

            <div className="surface-card flex items-start gap-3.5 p-5">
              <Cpu className="mt-0.5 size-5 shrink-0 text-primary" />
              <div className="min-w-0">
                <p className="text-xs uppercase tracking-wider text-muted-foreground">Feature Scaler</p>
                <p className="mt-1 font-semibold text-foreground">
                  {modelInfo?.scaler || "StandardScaler"}
                </p>
                <p className="mt-0.5 text-xs text-muted-foreground">Fitted training distribution</p>
              </div>
            </div>

            <div className="surface-card flex items-start gap-3.5 p-5">
              <Database className="mt-0.5 size-5 shrink-0 text-primary" />
              <div className="min-w-0">
                <p className="text-xs uppercase tracking-wider text-muted-foreground">Target Variable</p>
                <p className="mt-1 font-mono font-semibold text-foreground">
                  {modelInfo?.target || "defects"}
                </p>
                <p className="mt-0.5 text-xs text-muted-foreground">Binary defect classification</p>
              </div>
            </div>
          </div>

          <div className="surface-card flex items-center justify-between gap-4 p-4 text-xs text-muted-foreground">
            <span className="truncate font-mono">
              Model Artifact:{" "}
              <strong className="text-foreground">
                {modelInfo?.name ||
                  "Explainable_Hyperparameter_Optimized_Ensemble_Software_Defect_Prediction"}
              </strong>
            </span>
            <Badge variant="outline" className="shrink-0">
              Active Production Artifact
            </Badge>
          </div>
        </section>

        {/* Feature Importance */}
        <section className="space-y-4">
          <div>
            <h2 className="text-xl font-semibold tracking-tight">Feature Importance</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Normalized importance weights of the 15 selected features computed by the ensemble model
              estimators at <code className="font-mono text-xs">GET /api/model/feature-importance</code>.
            </p>
          </div>
          {loading ? (
            <LoadingState label="Loading real feature importance from model..." rows={6} />
          ) : (
            <FeatureImportanceChart data={importance} />
          )}
        </section>

        {/* Prediction Attribution */}
        <section className="space-y-4">
          <div>
            <h2 className="text-xl font-semibold tracking-tight">SHAP Prediction Attribution</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Per-feature game-theoretic SHAP contributions explain individual predictions. Positive
              contributions push toward defect risk; negative contributions push toward
              non-defect.
            </p>
          </div>
          <ShapExplanation contributions={[]} />
          <p className="text-sm text-muted-foreground">
            Run a{" "}
            <Link to="/predict" className="font-medium text-primary underline-offset-4 hover:underline">
              single prediction
            </Link>{" "}
            and click “View Explanation” to see real SHAP contribution values for that software module.
          </p>
        </section>

        {/* Model Performance Comparison */}
        <section className="space-y-4">
          <div>
            <h2 className="text-xl font-semibold tracking-tight">Model Performance Comparison</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Evaluation metrics across candidate models and the final Stacking Ensemble, loaded from{" "}
              <code className="font-mono text-xs">GET /api/model/metrics</code>.
            </p>
          </div>

          {loading ? (
            <LoadingState label="Loading model evaluation metrics..." rows={6} />
          ) : (
            <>
              <ModelComparisonChart data={metrics} />

              <div className="surface-card overflow-x-auto">
                <table className="w-full min-w-[680px] text-sm">
                  <caption className="sr-only">Model performance comparison</caption>
                  <thead>
                    <tr className="border-b border-border bg-surface text-left text-xs uppercase tracking-wide text-muted-foreground">
                      <th scope="col" className="px-5 py-3">Model</th>
                      <th scope="col" className="px-5 py-3">Accuracy</th>
                      <th scope="col" className="px-5 py-3">Precision</th>
                      <th scope="col" className="px-5 py-3">Recall</th>
                      <th scope="col" className="px-5 py-3">F1-score</th>
                      <th scope="col" className="px-5 py-3">ROC-AUC</th>
                      <th scope="col" className="px-5 py-3">Source</th>
                    </tr>
                  </thead>
                  <tbody>
                    {metrics.map((m) => (
                      <tr key={m.model} className="border-b border-border last:border-b-0">
                        <td className="px-5 py-3 font-medium">
                          {m.model}
                          {m.model.toLowerCase().includes("stacking") ? (
                            <Badge variant="default" className="ml-2 text-[10px]">
                              Final Model
                            </Badge>
                          ) : null}
                        </td>
                        <td className="px-5 py-3 font-mono text-xs">{cellValue(m.accuracy)}</td>
                        <td className="px-5 py-3 font-mono text-xs">{cellValue(m.precision)}</td>
                        <td className="px-5 py-3 font-mono text-xs">{cellValue(m.recall)}</td>
                        <td className="px-5 py-3 font-mono text-xs">{cellValue(m.f1)}</td>
                        <td className="px-5 py-3 font-mono text-xs">
                          {m.rocAuc !== undefined ? cellValue(m.rocAuc) : "—"}
                        </td>
                        <td className="px-5 py-3">
                          <Badge variant="secondary">Model service</Badge>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          )}
        </section>
      </div>
    </>
  );
}
