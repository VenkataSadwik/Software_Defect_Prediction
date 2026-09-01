import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  ResponsiveContainer,
  Tooltip as RTooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { FeatureImportanceItem, ModelMetric, ShapContribution } from "@/types";
import { EmptyState } from "@/components/common/States";
import { formatNumber, formatPercent } from "@/utils/format";

const axisProps = {
  stroke: "var(--color-muted-foreground)",
  fontSize: 12,
  tickLine: false,
  axisLine: false,
} as const;

export function FeatureImportanceChart({ data }: { data: FeatureImportanceItem[] }) {
  if (data.length === 0) {
    return (
      <EmptyState
        title="No feature importance available"
        message="Feature importance is served by the model backend at GET /api/model/features. Connect the ML service to populate this chart."
      />
    );
  }

  const sorted = [...data].sort((a, b) => b.importance - a.importance);

  return (
    <div className="surface-card p-4 sm:p-6" style={{ height: Math.max(320, sorted.length * 30) }}>
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={sorted} layout="vertical" margin={{ left: 24, right: 24 }}>
          <CartesianGrid horizontal={false} stroke="var(--color-border)" />
          <XAxis type="number" {...axisProps} />
          <YAxis type="category" dataKey="feature" width={100} {...axisProps} />
          <RTooltip
            cursor={{ fill: "var(--color-secondary)" }}
            contentStyle={{
              background: "var(--color-card)",
              border: "1px solid var(--color-border)",
              borderRadius: "var(--radius-md)",
              fontSize: 12,
            }}
            formatter={(value: number) => [formatNumber(value, 4), "Importance"]}
          />
          <Bar dataKey="importance" fill="var(--color-chart-1)" radius={[0, 4, 4, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

export function ModelComparisonChart({ data }: { data: ModelMetric[] }) {
  const usable = data.filter((d) => Number.isFinite(d.accuracy));
  if (usable.length === 0) {
    return (
      <EmptyState
        title="No metrics to chart"
        message="Model evaluation metrics come from GET /api/model/metrics."
      />
    );
  }

  return (
    <div className="surface-card h-[380px] p-4 sm:p-6">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={usable} margin={{ top: 8, right: 8, bottom: 8 }}>
          <CartesianGrid vertical={false} stroke="var(--color-border)" />
          <XAxis dataKey="model" {...axisProps} interval={0} angle={-18} height={70} dy={10} />
          <YAxis domain={[0, 1]} tickFormatter={(v: number) => `${Math.round(v * 100)}%`} {...axisProps} />
          <RTooltip
            cursor={{ fill: "var(--color-secondary)" }}
            contentStyle={{
              background: "var(--color-card)",
              border: "1px solid var(--color-border)",
              borderRadius: "var(--radius-md)",
              fontSize: 12,
            }}
            formatter={(value: number, name: string) => [formatPercent(value, 2), name]}
          />
          <Legend wrapperStyle={{ fontSize: 12 }} />
          <Bar dataKey="accuracy" name="Accuracy" fill="var(--color-chart-1)" radius={[4, 4, 0, 0]} />
          <Bar dataKey="precision" name="Precision" fill="var(--color-chart-2)" radius={[4, 4, 0, 0]} />
          <Bar dataKey="recall" name="Recall" fill="var(--color-chart-3)" radius={[4, 4, 0, 0]} />
          <Bar dataKey="f1" name="F1-score" fill="var(--color-chart-4)" radius={[4, 4, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

export function ShapExplanation({ contributions }: { contributions: ShapContribution[] }) {
  if (contributions.length === 0) {
    return (
      <EmptyState
        title="No explanation loaded"
        message="Run a prediction with the ML backend connected. SHAP contributions are returned by POST /api/explain — no values are generated in the browser."
      />
    );
  }

  const max = Math.max(...contributions.map((c) => Math.abs(c.impact))) || 1;
  const sorted = [...contributions].sort((a, b) => Math.abs(b.impact) - Math.abs(a.impact));

  return (
    <div className="surface-card overflow-hidden">
      <div className="grid grid-cols-[minmax(0,1fr)_auto_auto] gap-4 border-b border-border bg-surface px-5 py-3 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
        <span>Feature</span>
        <span className="text-right">Impact</span>
        <span className="hidden text-right sm:block">Direction</span>
      </div>
      <ul>
        {sorted.map((c) => {
          const positive = c.impact >= 0;
          return (
            <li
              key={c.feature}
              className="grid grid-cols-[minmax(0,1fr)_auto_auto] items-center gap-4 border-b border-border px-5 py-3 last:border-b-0"
            >
              <div className="min-w-0">
                <p className="truncate font-mono text-sm">{c.feature}</p>
                <div className="mt-1.5 h-1.5 w-full rounded-full bg-secondary">
                  <div
                    className={positive ? "h-full rounded-full bg-destructive" : "h-full rounded-full bg-success"}
                    style={{ width: `${(Math.abs(c.impact) / max) * 100}%` }}
                  />
                </div>
              </div>
              <span
                className={
                  positive
                    ? "text-right font-mono text-sm text-destructive"
                    : "text-right font-mono text-sm text-success"
                }
              >
                {positive ? "+" : ""}
                {formatNumber(c.impact)}
              </span>
              <span className="hidden text-right text-xs text-muted-foreground sm:block">
                {positive ? "Increases defect likelihood" : "Decreases defect likelihood"}
              </span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

export function ProbabilityDistributionChart({ values }: { values: number[] }) {
  const bins = Array.from({ length: 10 }, (_, i) => ({
    range: `${i * 10}–${i * 10 + 10}%`,
    count: 0,
    mid: i * 10 + 5,
  }));
  values.forEach((v) => {
    const idx = Math.min(9, Math.max(0, Math.floor(v * 10)));
    bins[idx]!.count += 1;
  });

  return (
    <div className="surface-card h-[300px] p-4 sm:p-6">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={bins}>
          <CartesianGrid vertical={false} stroke="var(--color-border)" />
          <XAxis dataKey="range" {...axisProps} interval={0} angle={-30} height={56} dy={8} />
          <YAxis allowDecimals={false} {...axisProps} />
          <RTooltip
            cursor={{ fill: "var(--color-secondary)" }}
            contentStyle={{
              background: "var(--color-card)",
              border: "1px solid var(--color-border)",
              borderRadius: "var(--radius-md)",
              fontSize: 12,
            }}
          />
          <Bar dataKey="count" name="Modules" radius={[4, 4, 0, 0]}>
            {bins.map((b) => (
              <Cell
                key={b.range}
                fill={b.mid >= 50 ? "var(--color-chart-5)" : "var(--color-chart-3)"}
              />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
