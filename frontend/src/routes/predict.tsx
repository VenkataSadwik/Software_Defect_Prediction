import { createFileRoute, Link } from "@tanstack/react-router";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AlertCircle, FileText, Loader2, RefreshCw, RotateCcw, Sparkles } from "lucide-react";
import { toast } from "sonner";
import { PageHeader } from "@/components/common/PageHeader";
import { ErrorState, LoadingState } from "@/components/common/States";
import { FeatureGroup, FeatureInput } from "@/components/predict/FeatureInput";
import { PredictionResult } from "@/components/predict/PredictionResult";
import { ShapExplanation } from "@/components/insights/Charts";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import {
  ApiError,
  checkHealth,
  explainPrediction,
  getFeatures,
  predictSingle,
} from "@/services/api";
import { addHistoryEntry } from "@/hooks/usePredictionHistory";
import {
  CONFIRMED_FEATURES,
  SAMPLE_FEATURE_VECTOR,
  groupFeatures,
  toFeatureDefinition,
  validateFeatureValue,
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
  const [backendAvailable, setBackendAvailable] = useState<boolean | null>(null);
  const [checkingHealth, setCheckingHealth] = useState(true);

  const resultRef = useRef<HTMLDivElement>(null);
  const explainRef = useRef<HTMLDivElement>(null);

  // Health check and feature metadata load
  const verifyBackendAndLoadFeatures = useCallback(async () => {
    setCheckingHealth(true);
    try {
      const health = await checkHealth();
      if (health.status === "ok" && health.model_loaded) {
        setBackendAvailable(true);
        // Load authoritative feature metadata from backend
        try {
          const featData = await getFeatures();
          if (featData.success && featData.features.length) {
            setFeatures(
              featData.features.map((f) => toFeatureDefinition(f.name, f.minimum, f.maximum)),
            );
          }
        } catch {
          /* Fall back to confirmed local feature definitions */
        }
      } else {
        setBackendAvailable(false);
      }
    } catch {
      setBackendAvailable(false);
    } finally {
      setCheckingHealth(false);
    }
  }, []);

  useEffect(() => {
    verifyBackendAndLoadFeatures();
  }, [verifyBackendAndLoadFeatures]);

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

  // Strict client-side validation for all 15 features
  const validate = (): FeatureVector | null => {
    const nextErrors: Record<string, string> = {};
    const payload: FeatureVector = {};
    const missing: string[] = [];
    const outOfRange: { name: string; minimum: number; maximum: number; value: number }[] = [];
    const invalidNumeric: string[] = [];

    features.forEach((f) => {
      const raw = (values[f.name] ?? "").trim();
      if (raw === "") {
        missing.push(f.name);
        nextErrors[f.name] = `${f.name} is required.`;
        return;
      }

      const num = Number(raw);
      if (!Number.isFinite(num)) {
        invalidNumeric.push(f.name);
        nextErrors[f.name] = `${f.name} must be a valid number.`;
        return;
      }

      if (num < f.minimum || num > f.maximum) {
        outOfRange.push({ name: f.name, minimum: f.minimum, maximum: f.maximum, value: num });
        nextErrors[f.name] = `${f.name} must be between ${f.minimum} and ${f.maximum}.`;
        return;
      }

      payload[f.name] = num;
    });

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) {
      const toastMessages: string[] = [];
      if (missing.length > 0) {
        toastMessages.push(`Missing: ${missing.join(", ")}`);
      }
      if (outOfRange.length > 0) {
        toastMessages.push(
          `Out of range: ${outOfRange.map((f) => `${f.name} (${f.minimum}–${f.maximum})`).join(", ")}`,
        );
      }
      if (invalidNumeric.length > 0) {
        toastMessages.push(`Invalid: ${invalidNumeric.join(", ")}`);
      }

      toast.error(toastMessages.join(" · "));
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

      addHistoryEntry({
        type: "Single",
        prediction: response.prediction,
        probability: response.probability,
        model: response.model,
        details: `loc: ${payload["loc"] ?? "—"} · Defect Prob: ${response.defect_percentage}%`,
      });

      toast.success("Prediction complete", {
        description: `${response.label} (${response.defect_percentage}%)`,
      });

      requestAnimationFrame(() =>
        resultRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }),
      );
    } catch (error) {
      let message = "Unable to connect to the prediction server.";

      if (error instanceof ApiError) {
        if (error.kind === "validation" && error.detail) {
          const d = error.detail;
          if (d.type === "FEATURE_OUT_OF_RANGE" && d.feature) {
            message = `Out of range: ${d.feature}${d.minimum !== undefined && d.maximum !== undefined ? ` (${d.minimum}–${d.maximum})` : ""}`;
            setErrors((prev) => ({
              ...prev,
              [d.feature as string]: `Value must be between ${d.minimum} and ${d.maximum}.`,
            }));
          } else if (d.type === "MISSING_FEATURE") {
            const featList = d.features ? d.features.join(", ") : d.feature || d.message;
            message = `Missing: ${featList}`;
          } else {
            message = d.message || error.message;
          }
        } else {
          message = error.message;
        }
      }

      setErrorMessage(message);
      setStatus("error");
      toast.error(message);
    }
  };

  const handleReset = () => {
    setValues({});
    setErrors({});
    setResult(null);
    setExplanation(null);
    setStatus("idle");
    setErrorMessage("");
    toast("Form reset to empty fields");
  };

  const handleLoadExample = () => {
    const stringValues: Record<string, string> = {};
    Object.entries(SAMPLE_FEATURE_VECTOR).forEach(([k, v]) => {
      stringValues[k] = String(v);
    });
    setValues(stringValues);
    setErrors({});
    setResult(null);
    setExplanation(null);
    setStatus("idle");
    setErrorMessage("");
    toast.info("Sample valid metrics loaded", {
      description: "Click 'Predict Defect' to run inference on these sample values.",
    });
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
      const data = await explainPrediction(payload);
      if (data && data.length > 0) {
        setExplanation(data);
        requestAnimationFrame(() =>
          explainRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }),
        );
      } else {
        toast.error("Explanation unavailable", {
          description: "Explainability data is currently unavailable for this model.",
        });
      }
    } catch (error) {
      const message =
        error instanceof ApiError ? error.message : "Explanation is currently unavailable.";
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
        subtitle="Enter 15 software module metrics to predict whether the module is likely to contain defects using the trained Stacking Ensemble."
        actions={
          <Button asChild variant="outline">
            <Link to="/bulk">Switch to bulk prediction</Link>
          </Button>
        }
      />

      <div className="mx-auto max-w-7xl space-y-8 px-4 py-12 sm:px-6 lg:px-8">
        {backendAvailable === false && !checkingHealth ? (
          <Alert variant="destructive" className="border-destructive/40 bg-destructive/10">
            <AlertCircle className="size-5" />
            <AlertTitle className="font-semibold">Backend unavailable</AlertTitle>
            <AlertDescription className="mt-1 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <span>
                Unable to connect to the ML prediction server at{" "}
                <code className="rounded bg-destructive/20 px-1 py-0.5 font-mono text-xs">
                  http://localhost:8000
                </code>
                . Please ensure the FastAPI backend is running.
              </span>
              <Button
                variant="outline"
                size="sm"
                className="shrink-0 bg-background"
                onClick={verifyBackendAndLoadFeatures}
              >
                <RefreshCw className="mr-2 size-3.5" />
                Try Again
              </Button>
            </AlertDescription>
          </Alert>
        ) : null}

        <div className="flex flex-col gap-3 rounded-lg border border-border bg-surface p-4 text-sm text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
          <p>
            Provide the 15 selected static software metrics. Real-time client-side validation enforces
            allowed minimum and maximum values (inclusive). Model inference is performed by the
            trained Stacking Ensemble on the backend.
          </p>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={handleLoadExample}
            className="shrink-0 gap-1.5"
          >
            <FileText className="size-3.5" />
            Load Example
          </Button>
        </div>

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
            <Button
              type="submit"
              size="lg"
              disabled={status === "loading" || backendAvailable === false}
            >
              {status === "loading" ? (
                <>
                  <Loader2 className="size-4 animate-spin" aria-hidden />
                  Analyzing software metrics…
                </>
              ) : (
                "Predict Defect"
              )}
            </Button>
            <Button type="button" size="lg" variant="outline" onClick={handleReset}>
              <RotateCcw className="size-4" aria-hidden />
              Reset Form
            </Button>
            <Button type="button" size="lg" variant="ghost" onClick={handleLoadExample}>
              Load Sample Metrics
            </Button>
          </div>
        </form>

        <div ref={resultRef} className="scroll-mt-24 space-y-6">
          {status === "loading" ? (
            <LoadingState label="Analyzing software metrics through StandardScaler and Stacking Ensemble…" />
          ) : null}
          {status === "error" ? (
            <ErrorState
              title="Prediction Error"
              message={errorMessage}
              onRetry={() => setStatus("idle")}
            />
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
                Real SHAP values computed by the backend model. Positive contribution pushes
                prediction toward defect; negative contribution pushes prediction toward
                non-defect.
              </p>
            </div>
            {explaining ? (
              <LoadingState label="Computing real SHAP contributions from model tree estimators…" />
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

