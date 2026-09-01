import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { BookOpen } from "lucide-react";
import { PageHeader } from "@/components/common/PageHeader";
import { BackendNotice, EmptyState, ErrorState, LoadingState } from "@/components/common/States";
import {
  FeatureImportanceChart,
  ModelComparisonChart,
  ShapExplanation,
} from "@/components/insights/Charts";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  ApiError,
  BACKEND_NOT_CONFIGURED_MESSAGE,
  IS_BACKEND_CONFIGURED,
  getFeatureImportance,
  getModelMetrics,
} from "@/services/api";
import { MOCK_MODEL_METRICS, REPORTED_MODEL_ACCURACY } from "@/services/mockData";
import { formatPercent } from "@/utils/format";
import type { FeatureImportanceItem, ModelMetric } from "@/types";

export const Route = createFileRoute("/insights")({
  head: () => ({
    meta: [
      { title: "Model Insights & Explainability — DefectAI" },
      {
        name: "description",
        content:
          "SHAP explanations, feature importance and a comparison of six tuned machine learning models for software defect prediction.",
      },
      { property: "og:title", content: "Model Insights & Explainability — DefectAI" },
      {
        property: "og:description",
        content:
          "See which software metrics drive each defect prediction and how the tuned models compare.",
      },
    ],
  }),
  component: Insights,
});

function cellValue(value: number) {
  return Number.isFinite(value) ? formatPercent(value, 2) : "Not reported";
}

function Insights() {
  const [importance, setImportance] = useState<FeatureImportanceItem[]>([]);
  const [metrics, setMetrics] = useState<ModelMetric[]>([]);
  const [loading, setLoading] = useState(IS_BACKEND_CONFIGURED);
  const [error, setError] = useState("");

  const load = () => {
    if (!IS_BACKEND_CONFIGURED) return;
    setLoading(true);
    setError("");
    Promise.all([getFeatureImportance(), getModelMetrics()])
      .then(([imp, met]) => {
        setImportance(imp);
        setMetrics(met);
      })
      .catch((err: unknown) => {
        setError(err instanceof ApiError ? err.message : "Could not load model insights.");
      })
      .finally(() => setLoading(false));
  };

  useEffect(load, []);

  // Until the backend responds, the table falls back to the accuracy figures
  // reported in the research paper (clearly labelled as reported results).
  const tableRows = metrics.length > 0 ? metrics : MOCK_MODEL_METRICS;

  return (
    <>
      <PageHeader
        eyebrow="Explainability"
        title="Model Insights & Explainability"
        subtitle="Understand which software metrics drive defect risk, how each prediction is attributed by SHAP, and how the six trained models compare."
        actions={
          <Button asChild variant="outline">
            <Link to="/predict">Run a prediction</Link>
          </Button>
        }
      />

      <div className="mx-auto max-w-7xl space-y-14 px-4 py-12 sm:px-6 lg:px-8">
        {!IS_BACKEND_CONFIGURED ? (
          <BackendNotice
            message={`${BACKEND_NOT_CONFIGURED_MESSAGE} Feature importance and SHAP values are never generated in the browser — the sections below stay empty until the model service supplies real values.`}
          />
        ) : null}

        {error ? <ErrorState message={error} onRetry={load} /> : null}

        <section className="space-y-4">
          <div>
            <h2 className="text-xl font-semibold tracking-tight">A. Feature Importance</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Global importance of the selected features, as reported by the trained model at{" "}
              <code className="font-mono text-xs">GET /api/model/features</code>.
            </p>
          </div>
          {loading ? (
            <LoadingState label="Loading feature importance…" rows={6} />
          ) : (
            <FeatureImportanceChart data={importance} />
          )}
        </section>

        <section className="space-y-4">
          <div>
            <h2 className="text-xl font-semibold tracking-tight">B. SHAP Summary</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              The backend-generated SHAP summary plot renders here once the model service exposes
              it.
            </p>
          </div>
          <EmptyState
            title="SHAP summary not loaded"
            message="Serve the SHAP summary image or values from the model service (for example a summaryImageUrl on POST /api/explain) and it will be displayed in this panel."
          />
        </section>

        <section className="space-y-4">
          <div>
            <h2 className="text-xl font-semibold tracking-tight">C. Prediction Explanation</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Per-feature attribution for a selected prediction. Positive contribution → pushes
              prediction toward defect. Negative contribution → pushes prediction toward
              non-defect.
            </p>
          </div>
          <ShapExplanation contributions={[]} />
          <p className="text-sm text-muted-foreground">
            Run a{" "}
            <Link to="/predict" className="font-medium text-primary underline-offset-4 hover:underline">
              single prediction
            </Link>{" "}
            and choose “View Explanation” to see the SHAP contributions for that module.
          </p>
        </section>

        <section className="space-y-4">
          <div>
            <h2 className="text-xl font-semibold tracking-tight">Model Performance Comparison</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Accuracy, precision, recall and F1-score across the six trained models. Live values
              come from <code className="font-mono text-xs">GET /api/model/metrics</code>.
            </p>
          </div>

          <div className="surface-card flex items-start gap-3 p-4">
            <BookOpen className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden />
            <div className="text-sm">
              <p className="font-medium">Reported research results</p>
              <p className="mt-1 text-muted-foreground">
                The research paper reports approximately{" "}
                {REPORTED_MODEL_ACCURACY.map(
                  (r, i) =>
                    `${r.model} ${formatPercent(r.accuracy, 2)}${
                      i < REPORTED_MODEL_ACCURACY.length - 1 ? ", " : ""
                    }`,
                )}
                . These are published results, not values computed by this interface.
              </p>
            </div>
          </div>

          {loading ? <LoadingState label="Loading model metrics…" rows={6} /> : (
            <>
              <ModelComparisonChart data={tableRows} />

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
                      <th scope="col" className="px-5 py-3">Source</th>
                    </tr>
                  </thead>
                  <tbody>
                    {tableRows.map((m) => (
                      <tr key={m.model} className="border-b border-border last:border-b-0">
                        <td className="px-5 py-3 font-medium">{m.model}</td>
                        <td className="px-5 py-3 font-mono text-xs">{cellValue(m.accuracy)}</td>
                        <td className="px-5 py-3 font-mono text-xs">{cellValue(m.precision)}</td>
                        <td className="px-5 py-3 font-mono text-xs">{cellValue(m.recall)}</td>
                        <td className="px-5 py-3 font-mono text-xs">{cellValue(m.f1)}</td>
                        <td className="px-5 py-3">
                          {metrics.length > 0 ? (
                            <Badge variant="secondary">Model service</Badge>
                          ) : m.reported ? (
                            <Badge variant="outline">Reported in paper</Badge>
                          ) : (
                            <Badge variant="outline">Awaiting backend</Badge>
                          )}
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
