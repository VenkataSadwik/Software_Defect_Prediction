import { createFileRoute, Link } from "@tanstack/react-router";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Loader2, RotateCcw, Sparkles } from "lucide-react";
import { toast } from "sonner";
import { PageHeader } from "@/components/common/PageHeader";
import { BackendNotice, ErrorState, LoadingState } from "@/components/common/States";
import { FeatureGroup, FeatureInput } from "@/components/predict/FeatureInput";
import { PredictionResult } from "@/components/predict/PredictionResult";
import { ShapExplanation } from "@/components/insights/Charts";
import { Button } from "@/components/ui/button";
import {
  ApiError,
  BACKEND_NOT_CONFIGURED_MESSAGE,
  IS_BACKEND_CONFIGURED,
  getModelFeatures,
  getShapExplanation,
  predictSingle,
} from "@/services/api";
import { addHistoryEntry } from "@/hooks/usePredictionHistory";
import {
  CONFIRMED_FEATURES,
  DECLARED_INPUT_FEATURE_COUNT,
  SELECTED_FEATURE_COUNT,
  groupFeatures,
  toFeatureDefinition,
} from "@/utils/features";
import type {
  FeatureDefinition,
  FeatureVector,
  ShapContribution,
  SinglePredictionResponse,
} from "@/types";

export const Route = createFileRoute("/predict")({
  head: () => ({
    meta: [
      { title: "Single Software Defect Prediction — DefectAI" },
      {
        name: "description",
        content:
          "Enter software module metrics and predict whether the module is likely to contain defects, with a SHAP explanation of the result.",
      },
      { property: "og:title", content: "Single Software Defect Prediction — DefectAI" },
      {
        property: "og:description",
        content: "Score a single software module from its static code metrics.",
      },
    ],
  }),
  component: SinglePrediction,
});

function SinglePrediction() {
  const [features, setFeatures] = useState<FeatureDefinition[]>(CONFIRMED_FEATURES);
  const [values, setValues] = useState<Record<string, string>>({});
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [result, setResult] = useState<SinglePredictionResponse | null>(null);
  const [errorMessage, setErrorMessage] = useState("");
  const [explanation, setExplanation] = useState<ShapContribution[] | null>(null);
  const [explaining, setExplaining] = useState(false);
  const resultRef = useRef<HTMLDivElement>(null);
  const explainRef = useRef<HTMLDivElement>(null);

  // Pull the authoritative feature contract from the backend when available.
  useEffect(() => {
    if (!IS_BACKEND_CONFIGURED) return;
    let cancelled = false;
    getModelFeatures()
      .then((data) => {
        if (cancelled || !data?.inputFeatures?.length) return;
        setFeatures(data.inputFeatures.map(toFeatureDefinition));
      })
      .catch(() => {
        /* fall back to the confirmed feature list */
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const grouped = useMemo(() => groupFeatures(features), [features]);

  const setValue = useCallback((name: string, value: string) => {
    setValues((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => {
      if (!prev[name]) return prev;
      const next = { ...prev };
      delete next[name];
      return next;
    });
  }, []);

  const validate = (): FeatureVector | null => {
    const nextErrors: Record<string, string> = {};
    const payload: FeatureVector = {};

    features.forEach((f) => {
      const raw = (values[f.name] ?? "").trim();
      if (raw === "") {
        nextErrors[f.name] = "This metric is required.";
        return;
      }
      const num = Number(raw);
      if (!Number.isFinite(num)) {
        nextErrors[f.name] = "Enter a valid number.";
        return;
      }
      if (num < 0) {
        nextErrors[f.name] = "Software metrics cannot be negative.";
        return;
      }
      payload[f.name] = num;
    });

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) {
      toast.error("Please fix the highlighted fields", {
        description: `${Object.keys(nextErrors).length} metric(s) need attention.`,
      });
      return null;
    }
    return payload;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const payload = validate();
    if (!payload) return;

    setStatus("loading");
    setResult(null);
    setExplanation(null);
    setErrorMessage("");

    try {
      const response = await predictSingle(payload);
      setResult(response);
      setStatus("success");
      if (response.explanation?.length) setExplanation(response.explanation);
      addHistoryEntry({
        type: "Single",
        prediction: response.prediction,
        probability: response.probability,
        model: response.model,
        details: "Single module prediction",
      });
      toast.success("Prediction complete", { description: response.prediction });
      requestAnimationFrame(() =>
        resultRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }),
      );
    } catch (error) {
      const message =
        error instanceof ApiError ? error.message : "Unexpected error while predicting.";
      setErrorMessage(message);
      setStatus("error");
      toast.error("Prediction failed", { description: message });
    }
  };

  const handleReset = () => {
    setValues({});
    setErrors({});
    setResult(null);
    setExplanation(null);
    setStatus("idle");
    setErrorMessage("");
    toast("Form reset");
  };

  const handleExplain = async () => {
    if (explanation?.length) {
      explainRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
      return;
    }
    const payload = validate();
    if (!payload) return;
    setExplaining(true);
    try {
      const data = await getShapExplanation(payload);
      setExplanation(data.contributions ?? []);
      requestAnimationFrame(() =>
        explainRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }),
      );
    } catch (error) {
      const message =
        error instanceof ApiError ? error.message : "Unexpected error while explaining.";
      toast.error("Explanation unavailable", { description: message });
    } finally {
      setExplaining(false);
    }
  };

  return (
    <>
      <PageHeader
        eyebrow="Prediction"
        title="Single Software Defect Prediction"
        subtitle="Enter software module metrics to predict whether the module is likely to contain defects."
        actions={
          <Button asChild variant="outline">
            <Link to="/bulk">Switch to bulk prediction</Link>
          </Button>
        }
      />

      <div className="mx-auto max-w-7xl space-y-8 px-4 py-12 sm:px-6 lg:px-8">
        {!IS_BACKEND_CONFIGURED ? (
          <BackendNotice
            message={`${BACKEND_NOT_CONFIGURED_MESSAGE} The form below is fully functional and will send your metrics to POST /api/predict — nothing is predicted in the browser.`}
          />
        ) : null}

        <p className="rounded-lg border border-border bg-surface p-4 text-sm text-muted-foreground">
          Provide the original input metrics for the module. Preprocessing — feature selection down
          to {SELECTED_FEATURE_COUNT} features, scaling and model inference — is handled entirely by
          the pipeline; you never apply those steps yourself. The project defines{" "}
          {DECLARED_INPUT_FEATURE_COUNT} input metrics and the form always mirrors the exact list
          the trained model expects.
        </p>

        <form onSubmit={handleSubmit} noValidate className="space-y-6">
          {grouped.map((group, i) => (
            <FeatureGroup
              key={group.id}
              index={i + 1}
              title={group.title}
              description={group.description}
            >
              {group.features.map((f) => (
                <FeatureInput
                  key={f.name}
                  feature={f}
                  value={values[f.name] ?? ""}
                  error={errors[f.name]}
                  onChange={(v) => setValue(f.name, v)}
                />
              ))}
            </FeatureGroup>
          ))}

          <div className="flex flex-wrap gap-3">
            <Button type="submit" size="lg" disabled={status === "loading"}>
              {status === "loading" ? (
                <>
                  <Loader2 className="size-4 animate-spin" aria-hidden />
                  Predicting…
                </>
              ) : (
                "Predict Defect"
              )}
            </Button>
            <Button type="button" size="lg" variant="outline" onClick={handleReset}>
              <RotateCcw className="size-4" aria-hidden />
              Reset Form
            </Button>
          </div>
        </form>

        <div ref={resultRef} className="scroll-mt-24 space-y-6">
          {status === "loading" ? <LoadingState label="Running the model pipeline…" /> : null}
          {status === "error" ? (
            <ErrorState message={errorMessage} onRetry={() => setStatus("idle")} />
          ) : null}
          {status === "success" && result ? (
            <PredictionResult result={result} onViewExplanation={handleExplain} />
          ) : null}
        </div>

        {explaining || explanation ? (
          <div ref={explainRef} className="scroll-mt-24 space-y-4">
            <div>
              <h2 className="text-xl font-semibold tracking-tight">SHAP Explanation</h2>
              <p className="mt-1 text-sm text-muted-foreground">
                Positive contribution → pushes prediction toward defect. Negative contribution →
                pushes prediction toward non-defect.
              </p>
            </div>
            {explaining ? (
              <LoadingState label="Computing SHAP contributions…" />
            ) : (
              <ShapExplanation contributions={explanation ?? []} />
            )}
            <Button asChild variant="outline">
              <Link to="/insights">
                <Sparkles className="size-4" aria-hidden />
                Open Model Insights
              </Link>
            </Button>
          </div>
        ) : null}
      </div>
    </>
  );
}
