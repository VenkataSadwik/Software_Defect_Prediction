import { AlertOctagon, CheckCircle2, Sparkles } from "lucide-react";
import type { SinglePredictionResponse } from "@/types";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ProbabilityGauge } from "./ProbabilityGauge";
import { formatPercent } from "@/utils/format";
import { cn } from "@/lib/utils";

interface Props {
  result: SinglePredictionResponse;
  onViewExplanation?: () => void;
}

export function PredictionResult({ result, onViewExplanation }: Props) {
  const defective = result.prediction === "DEFECTIVE";

  return (
    <section
      aria-live="polite"
      className={cn(
        "surface-card overflow-hidden",
        defective ? "border-destructive/35" : "border-success/35",
      )}
    >
      <div
        className={cn(
          "flex items-center gap-2 border-b px-6 py-3 text-sm font-medium",
          defective
            ? "border-destructive/25 bg-destructive/8 text-destructive"
            : "border-success/25 bg-success/8 text-success",
        )}
      >
        {defective ? (
          <AlertOctagon className="size-4" aria-hidden />
        ) : (
          <CheckCircle2 className="size-4" aria-hidden />
        )}
        Prediction Result
      </div>

      <div className="flex flex-col items-center gap-8 p-6 sm:flex-row sm:p-8">
        <ProbabilityGauge probability={result.probability} defective={defective} />

        <div className="flex-1 space-y-4 text-center sm:text-left">
          <div>
            <p className="text-xs uppercase tracking-[0.18em] text-muted-foreground">
              Module classified as
            </p>
            <h2
              className={cn(
                "mt-1 text-3xl font-semibold tracking-tight",
                defective ? "text-destructive" : "text-success",
              )}
            >
              {result.prediction}
            </h2>
          </div>

          <dl className="grid gap-3 sm:grid-cols-3">
            <div>
              <dt className="text-xs text-muted-foreground">Probability</dt>
              <dd className="text-sm font-semibold">{formatPercent(result.probability)}</dd>
            </div>
            <div>
              <dt className="text-xs text-muted-foreground">Confidence</dt>
              <dd className="text-sm font-semibold">
                <Badge variant="secondary">{result.confidence}</Badge>
              </dd>
            </div>
            <div>
              <dt className="text-xs text-muted-foreground">Model</dt>
              <dd className="text-sm font-semibold">{result.model}</dd>
            </div>
          </dl>

          <p className="text-sm text-muted-foreground">
            {defective
              ? "This module shows metric patterns associated with defect-prone code. Prioritise it during code review and testing."
              : "This module does not show defect-prone metric patterns. Standard testing effort is likely sufficient."}
          </p>

          {onViewExplanation ? (
            <Button onClick={onViewExplanation} variant="outline" className="gap-2">
              <Sparkles className="size-4" aria-hidden />
              View Explanation
            </Button>
          ) : null}
        </div>
      </div>
    </section>
  );
}
