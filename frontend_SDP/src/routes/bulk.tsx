import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Cell, Legend, Pie, PieChart, ResponsiveContainer, Tooltip as RTooltip } from "recharts";
import { Download, Loader2, Play } from "lucide-react";
import { toast } from "sonner";
import { PageHeader } from "@/components/common/PageHeader";
import { BackendNotice, EmptyState, ErrorState, LoadingState } from "@/components/common/States";
import { FileUploader, type FileValidation } from "@/components/bulk/FileUploader";
import { BulkResultTable } from "@/components/bulk/BulkResultTable";
import { ProbabilityDistributionChart } from "@/components/insights/Charts";
import { MetricCard } from "@/components/home/Cards";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import {
  ApiError,
  BACKEND_NOT_CONFIGURED_MESSAGE,
  IS_BACKEND_CONFIGURED,
  predictBulk,
} from "@/services/api";
import { addHistoryEntry } from "@/hooks/usePredictionHistory";
import { downloadCsv, parseCsv, toCsv } from "@/utils/csv";
import { formatPercent } from "@/utils/format";
import { CONFIRMED_FEATURES, TARGET_COLUMN } from "@/utils/features";
import type { BulkPredictionResponse } from "@/types";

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

const STAGES = ["Uploading", "Validating", "Processing", "Predicting", "Complete"] as const;
type Stage = (typeof STAGES)[number] | null;

const normalise = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, "");

function BulkPrediction() {
  const [file, setFile] = useState<File | null>(null);
  const [validation, setValidation] = useState<FileValidation | null>(null);
  const [stage, setStage] = useState<Stage>(null);
  const [result, setResult] = useState<BulkPredictionResponse | null>(null);
  const [errorMessage, setErrorMessage] = useState("");

  const running = stage !== null && stage !== "Complete";

  const handleSelect = async (picked: File) => {
    setResult(null);
    setErrorMessage("");
    setStage(null);
    setFile(picked);

    const ext = picked.name.split(".").pop()?.toLowerCase();
    if (ext !== "csv" && ext !== "xlsx") {
      setValidation({
        status: "invalid",
        recordCount: null,
        messages: ["Unsupported file type. Upload a .csv or .xlsx file."],
      });
      return;
    }

    if (ext === "xlsx") {
      setValidation({
        status: "warning",
        recordCount: null,
        messages: [
          "Excel workbooks are parsed and validated by the model service after upload; column checks run server-side.",
        ],
      });
      return;
    }

    const text = await picked.text();
    const { headers, rows } = parseCsv(text);
    const messages: string[] = [];
    let status: FileValidation["status"] = "valid";

    if (headers.length === 0 || rows.length === 0) {
      setValidation({
        status: "invalid",
        recordCount: 0,
        messages: ["The file contains no data rows."],
      });
      return;
    }

    const present = new Set(headers.map(normalise));
    const missing = CONFIRMED_FEATURES.filter((f) => !present.has(normalise(f.name))).map(
      (f) => f.name,
    );
    if (missing.length > 0) {
      status = "invalid";
      messages.push(`Missing expected feature column(s): ${missing.join(", ")}.`);
    }

    const unknown = headers.filter(
      (h) =>
        normalise(h) !== normalise(TARGET_COLUMN) &&
        !CONFIRMED_FEATURES.some((f) => normalise(f.name) === normalise(h)),
    );
    if (unknown.length > 0 && status !== "invalid") {
      status = "warning";
      messages.push(
        `Unrecognised column(s) will be validated by the model service: ${unknown.join(", ")}.`,
      );
    }

    const badCells = rows.reduce((count, row) => {
      return (
        count +
        row.filter((cell, i) => {
          if (normalise(headers[i] ?? "") === normalise(TARGET_COLUMN)) return false;
          return cell !== "" && !Number.isFinite(Number(cell));
        }).length
      );
    }, 0);
    if (badCells > 0) {
      status = "invalid";
      messages.push(`${badCells} cell(s) contain non-numeric values.`);
    }

    if (present.has(normalise(TARGET_COLUMN))) {
      messages.push(
        `The '${TARGET_COLUMN}' column is present but not required — it is ignored during prediction.`,
      );
    }

    setValidation({ status, recordCount: rows.length, messages });
  };

  const handleClear = () => {
    setFile(null);
    setValidation(null);
    setResult(null);
    setStage(null);
    setErrorMessage("");
  };

  const handleRun = async () => {
    if (!file) return;
    setErrorMessage("");
    setResult(null);

    setStage("Uploading");
    await new Promise((r) => setTimeout(r, 250));
    setStage("Validating");
    await new Promise((r) => setTimeout(r, 250));
    setStage("Processing");

    try {
      setStage("Predicting");
      const response = await predictBulk(file);
      setResult(response);
      setStage("Complete");
      addHistoryEntry({
        type: "Bulk",
        prediction: response.defective > 0 ? "MIXED" : "NON-DEFECTIVE",
        probability: response.averageProbability,
        model: response.model,
        details: `${file.name} · ${response.totalRecords} records`,
      });
      toast.success("Bulk prediction complete", {
        description: `${response.totalRecords} records scored.`,
      });
    } catch (error) {
      const message =
        error instanceof ApiError ? error.message : "Unexpected error during bulk prediction.";
      setErrorMessage(message);
      setStage(null);
      toast.error("Bulk prediction failed", { description: message });
    }
  };

  const handleDownload = () => {
    if (!result) return;
    const inputColumns = Array.from(
      new Set(result.rows.flatMap((r) => Object.keys(r.input ?? {}))),
    );
    const headers = ["record", ...inputColumns, "prediction", "defect_probability", "confidence"];
    const rows = result.rows.map((r) => [
      r.record,
      ...inputColumns.map((c) => r.input?.[c] ?? ""),
      r.prediction,
      r.probability,
      r.confidence,
    ]);
    downloadCsv("defectai-bulk-results.csv", toCsv(headers, rows));
    toast.success("Results downloaded");
  };

  const stageIndex = stage ? STAGES.indexOf(stage) : -1;

  return (
    <>
      <PageHeader
        eyebrow="Batch scoring"
        title="Bulk Software Defect Prediction"
        subtitle="Upload multiple software module records and generate predictions automatically."
      />

      <div className="mx-auto max-w-7xl space-y-8 px-4 py-12 sm:px-6 lg:px-8">
        {!IS_BACKEND_CONFIGURED ? (
          <BackendNotice
            message={`${BACKEND_NOT_CONFIGURED_MESSAGE} Files are validated locally, then sent to POST /api/predict/bulk — no scores are produced in the browser.`}
          />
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
            disabled={!file || validation?.status === "invalid" || running}
            onClick={handleRun}
          >
            {running ? (
              <>
                <Loader2 className="size-4 animate-spin" aria-hidden />
                {stage}…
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
              Download Results
            </Button>
          ) : null}
        </div>

        {stage ? (
          <div className="surface-card space-y-3 p-6" aria-live="polite">
            <Progress value={((stageIndex + 1) / STAGES.length) * 100} />
            <ol className="flex flex-wrap gap-x-6 gap-y-2 text-sm">
              {STAGES.map((s, i) => (
                <li
                  key={s}
                  className={
                    i < stageIndex
                      ? "text-success"
                      : i === stageIndex
                        ? "font-semibold text-foreground"
                        : "text-muted-foreground"
                  }
                >
                  {s}
                </li>
              ))}
            </ol>
          </div>
        ) : null}

        {running ? <LoadingState label="The model service is scoring your records…" /> : null}
        {errorMessage ? <ErrorState message={errorMessage} onRetry={handleRun} /> : null}

        {result ? (
          <div className="space-y-8">
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              <MetricCard label="Total Records" value={String(result.totalRecords)} />
              <MetricCard label="Defective" value={String(result.defective)} tone="danger" />
              <MetricCard label="Non-Defective" value={String(result.nonDefective)} tone="success" />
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
            message="Upload a CSV or XLSX where each row is one software module described by the original input metrics. The defects target column is not required."
          />
        ) : null}
      </div>
    </>
  );
}
