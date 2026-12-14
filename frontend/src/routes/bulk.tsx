import { createFileRoute } from "@tanstack/react-router";
import { useCallback, useEffect, useState } from "react";
import { Cell, Legend, Pie, PieChart, ResponsiveContainer, Tooltip as RTooltip } from "recharts";
import { AlertCircle, Download, FileSpreadsheet, Loader2, Play, RefreshCw } from "lucide-react";
import { toast } from "sonner";
import { PageHeader } from "@/components/common/PageHeader";
import { EmptyState, ErrorState, LoadingState } from "@/components/common/States";
import { FileUploader, type FileValidation } from "@/components/bulk/FileUploader";
import { BulkResultTable } from "@/components/bulk/BulkResultTable";
import { ProbabilityDistributionChart } from "@/components/insights/Charts";
import { MetricCard } from "@/components/home/Cards";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import {
  ApiError,
  checkHealth,
  getBulkTemplateUrl,
  predictBulk,
} from "@/services/api";
import { addHistoryEntry } from "@/hooks/usePredictionHistory";
import { downloadCsv, parseCsv, toCsv } from "@/utils/csv";
import { formatPercent } from "@/utils/format";
import { CONFIRMED_FEATURES, FEATURE_RANGES, TARGET_COLUMN } from "@/utils/features";
import type { ApiValidationErrorItem, BulkPredictionResponse } from "@/types";

export const Route = createFileRoute("/bulk")({
  head: () => ({
    meta: [
      { title: "Bulk Software Defect Prediction — DefectAI" },
      {
        name: "description",
        content:
          "Upload a CSV or XLSX of software module metrics and generate defect predictions, summaries and downloadable results in one batch.",
      },
      { property: "og:title", content: "Bulk Software Defect Prediction — DefectAI" },
      {
        property: "og:description",
        content: "Batch-score an entire codebase and prioritise testing effort.",
      },
    ],
  }),
  component: BulkPrediction,
});

const normalise = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, "");

function BulkPrediction() {
  const [file, setFile] = useState<File | null>(null);
  const [validation, setValidation] = useState<FileValidation | null>(null);
  const [running, setRunning] = useState(false);
  const [result, setResult] = useState<BulkPredictionResponse | null>(null);
  const [errorMessage, setErrorMessage] = useState("");
  const [detailedErrors, setDetailedErrors] = useState<ApiValidationErrorItem[]>([]);
  const [backendAvailable, setBackendAvailable] = useState<boolean | null>(null);
  const [checkingHealth, setCheckingHealth] = useState(true);

  const verifyBackend = useCallback(async () => {
    setCheckingHealth(true);
    try {
      const health = await checkHealth();
      setBackendAvailable(health.status === "ok" && health.model_loaded);
    } catch {
      setBackendAvailable(false);
    } finally {
      setCheckingHealth(false);
    }
  }, []);

  useEffect(() => {
    verifyBackend();
  }, [verifyBackend]);

  const handleSelect = async (picked: File) => {
    setResult(null);
    setErrorMessage("");
    setDetailedErrors([]);
    setFile(picked);

    const ext = picked.name.split(".").pop()?.toLowerCase();
    if (ext !== "csv" && ext !== "xlsx") {
      setValidation({
        status: "invalid",
        recordCount: null,
        messages: ["Unsupported file format. Please upload a .csv or .xlsx file."],
      });
      return;
    }

    if (ext === "xlsx") {
      setValidation({
        status: "warning",
        recordCount: null,
        messages: [
          "Excel workbook detected. Server will parse sheets and validate all 15 columns and metric ranges upon submission.",
        ],
      });
      return;
    }

    // CSV Client Validation
    const text = await picked.text();
    const { headers, rows } = parseCsv(text);
    const messages: string[] = [];
    let status: FileValidation["status"] = "valid";

    if (headers.length === 0 || rows.length === 0) {
      setValidation({
        status: "invalid",
        recordCount: 0,
        messages: ["The uploaded file contains no data rows."],
      });
      return;
    }

    const present = new Set(headers.map(normalise));
    const missing = CONFIRMED_FEATURES.filter((f) => !present.has(normalise(f.name))).map(
      (f) => f.name,
    );
    if (missing.length > 0) {
      status = "invalid";
      messages.push(`Missing required feature column(s): ${missing.join(", ")}.`);
    }

    // Check for non-numeric or out-of-range cells
    const headerMap = headers.map((h) => {
      const matched = CONFIRMED_FEATURES.find((f) => normalise(f.name) === normalise(h));
      return matched ? matched.name : null;
    });

    let badNumericCells = 0;
    const outOfRangeSamples: string[] = [];

    rows.forEach((row, rowIdx) => {
      row.forEach((cell, colIdx) => {
        const feat = headerMap[colIdx];
        if (!feat) return;
        const val = Number(cell);
        if (cell === "" || !Number.isFinite(val)) {
          badNumericCells += 1;
        } else {
          const r = FEATURE_RANGES[feat];
          if (r && (val < r.min || val > r.max)) {
            if (outOfRangeSamples.length < 3) {
              outOfRangeSamples.push(
                `Row ${rowIdx + 1}: ${feat} = ${val} (Allowed: ${r.min} – ${r.max})`,
              );
            }
          }
        }
      });
    });

    if (badNumericCells > 0) {
      status = "invalid";
      messages.push(`${badNumericCells} cell(s) contain non-numeric or empty values.`);
    }

    if (outOfRangeSamples.length > 0) {
      status = "invalid";
      messages.push(
        `Feature values outside allowed range: ${outOfRangeSamples.join("; ")}${
          outOfRangeSamples.length === 3 ? "..." : ""
        }`,
      );
    }

    if (present.has(normalise(TARGET_COLUMN))) {
      messages.push(
        `Note: The '${TARGET_COLUMN}' column is present and will be ignored during inference.`,
      );
    }

    setValidation({ status, recordCount: rows.length, messages });
  };

  const handleClear = () => {
    setFile(null);
    setValidation(null);
    setResult(null);
    setRunning(false);
    setErrorMessage("");
    setDetailedErrors([]);
  };

  const handleRun = async () => {
    if (!file) return;
    setErrorMessage("");
    setDetailedErrors([]);
    setResult(null);
    setRunning(true);

    try {
      const response = await predictBulk(file);
      setResult(response);
      addHistoryEntry({
        type: "Bulk",
        prediction: response.defective > 0 ? "MIXED" : "NON-DEFECTIVE",
        probability: response.averageProbability,
        model: response.model,
        details: `${file.name} · ${response.totalRecords} records (${response.defectivePercentage}% Defective)`,
      });
      toast.success("Bulk prediction complete", {
        description: `${response.totalRecords} software modules scored successfully.`,
      });
    } catch (error) {
      let message = "Unexpected error during bulk prediction.";
      if (error instanceof ApiError) {
        message = error.message;
        if (error.detail?.errors && Array.isArray(error.detail.errors)) {
          setDetailedErrors(error.detail.errors);
          const outFeatures = Array.from(new Set(error.detail.errors.map((e) => e.feature)));
          if (outFeatures.length > 0) {
            message = `Out of range: ${outFeatures.join(", ")}`;
          }
        } else if (error.detail?.type === "FEATURE_OUT_OF_RANGE" && error.detail.feature) {
          message = `Out of range: ${error.detail.feature}`;
        } else if (error.detail?.type === "MISSING_FEATURE") {
          const missingFeats = error.detail.features?.join(", ") || error.detail.feature || error.message;
          message = `Missing: ${missingFeats}`;
        }
      }
      setErrorMessage(message);
      toast.error(message);
    } finally {
      setRunning(false);
    }
  };

  const handleDownload = () => {
    if (!result) return;
    const featureCols = CONFIRMED_FEATURES.map((f) => f.name);
    const headers = [
      "Row",
      ...featureCols,
      "Prediction",
      "Label",
      "Defect_Probability",
      "Defect_Percentage",
      "Confidence",
    ];

    const rows = result.rows.map((r) => [
      r.record,
      ...featureCols.map((c) => r.input?.[c] ?? ""),
      r.prediction,
      r.label,
      r.probability,
      `${r.percentage}%`,
      r.confidence,
    ]);

    downloadCsv("defect_predictions.csv", toCsv(headers, rows));
    toast.success("Predictions downloaded as defect_predictions.csv");
  };

  return (
    <>
      <PageHeader
        eyebrow="Batch scoring"
        title="Bulk Software Defect Prediction"
        subtitle="Upload multiple software module records in CSV or XLSX format to run batch inference against the trained Stacking Ensemble."
        actions={
          <Button asChild variant="outline">
            <a href={getBulkTemplateUrl()} download="defect_prediction_template.csv">
              <Download className="mr-2 size-4" />
              Download CSV Template
            </a>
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
                Unable to reach the ML backend. Please ensure the FastAPI server is running at{" "}
                <code className="rounded bg-destructive/20 px-1 py-0.5 font-mono text-xs">
                  http://localhost:8000
                </code>
                .
              </span>
              <Button
                variant="outline"
                size="sm"
                className="shrink-0 bg-background"
                onClick={verifyBackend}
              >
                <RefreshCw className="mr-2 size-3.5" />
                Try Again
              </Button>
            </AlertDescription>
          </Alert>
        ) : null}

        <FileUploader
          file={file}
          validation={validation}
          disabled={running}
          onSelect={handleSelect}
          onClear={handleClear}
        />

        <div className="flex flex-wrap items-center gap-3">
          <Button
            size="lg"
            disabled={!file || validation?.status === "invalid" || running || backendAvailable === false}
            onClick={handleRun}
          >
            {running ? (
              <>
                <Loader2 className="size-4 animate-spin" aria-hidden />
                Scoring dataset with model…
              </>
            ) : (
              <>
                <Play className="size-4" aria-hidden />
                Run Bulk Prediction
              </>
            )}
          </Button>
          {result ? (
            <Button size="lg" variant="outline" onClick={handleDownload}>
              <Download className="size-4" aria-hidden />
              Download defect_predictions.csv
            </Button>
          ) : null}
          <Button asChild variant="ghost" size="lg">
            <a href={getBulkTemplateUrl()} download="defect_prediction_template.csv">
              <FileSpreadsheet className="mr-2 size-4" />
              Sample CSV Template
            </a>
          </Button>
        </div>

        {running ? (
          <LoadingState label="FastAPI server is running StandardScaler and Explainable Stacking Ensemble across records…" />
        ) : null}

        {errorMessage ? (
          <div className="space-y-4">
            <ErrorState
              title="Bulk Prediction Failed"
              message={errorMessage}
              onRetry={handleRun}
            />

            {detailedErrors.length > 0 ? (
              <div className="surface-card overflow-hidden border-destructive/30">
                <div className="border-b border-border bg-destructive/10 px-5 py-3 text-sm font-semibold text-destructive">
                  Validation Error Details ({detailedErrors.length} issues)
                </div>
                <div className="max-h-60 overflow-y-auto">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b bg-surface text-muted-foreground">
                        <th className="px-4 py-2">Row</th>
                        <th className="px-4 py-2">Feature</th>
                        <th className="px-4 py-2">Provided Value</th>
                        <th className="px-4 py-2">Allowed Range</th>
                      </tr>
                    </thead>
                    <tbody>
                      {detailedErrors.map((err, i) => (
                        <tr key={i} className="border-b last:border-b-0">
                          <td className="px-4 py-2 font-mono">Row {err.row ?? "—"}</td>
                          <td className="px-4 py-2 font-mono font-medium">{err.feature}</td>
                          <td className="px-4 py-2 font-mono text-destructive">{String(err.value)}</td>
                          <td className="px-4 py-2 font-mono text-muted-foreground">
                            {err.minimum ?? "0"} to {err.maximum ?? "—"}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            ) : null}
          </div>
        ) : null}

        {result ? (
          <div className="space-y-8">
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              <MetricCard label="Total Records" value={String(result.totalRecords)} />
              <MetricCard
                label="Defective"
                value={`${result.defective} (${result.defectivePercentage}%)`}
                tone="danger"
              />
              <MetricCard
                label="Non-Defective"
                value={`${result.nonDefective} (${result.nonDefectivePercentage}%)`}
                tone="success"
              />
              <MetricCard
                label="Average Defect Probability"
                value={formatPercent(result.averageProbability)}
                tone="primary"
                caption={`Model: ${result.model}`}
              />
            </div>

            <div className="grid gap-6 lg:grid-cols-2">
              <div className="surface-card h-[300px] p-4 sm:p-6">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={[
                        { name: "Defective", value: result.defective },
                        { name: "Non-Defective", value: result.nonDefective },
                      ]}
                      dataKey="value"
                      innerRadius="55%"
                      outerRadius="80%"
                      paddingAngle={2}
                    >
                      <Cell fill="var(--color-chart-5)" />
                      <Cell fill="var(--color-chart-3)" />
                    </Pie>
                    <RTooltip
                      contentStyle={{
                        background: "var(--color-card)",
                        border: "1px solid var(--color-border)",
                        borderRadius: "var(--radius-md)",
                        fontSize: 12,
                      }}
                    />
                    <Legend wrapperStyle={{ fontSize: 12 }} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <ProbabilityDistributionChart values={result.rows.map((r) => r.probability)} />
            </div>

            <BulkResultTable rows={result.rows} />
          </div>
        ) : !running && !errorMessage && !file ? (
          <EmptyState
            title="No dataset uploaded yet"
            message="Upload a CSV or XLSX where each row is one software module described by the 15 selected static code metrics. The defects target column is not required."
          />
        ) : null}
      </div>
    </>
  );
}
