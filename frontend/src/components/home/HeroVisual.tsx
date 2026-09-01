/**
 * Abstract AI/ML hero visual: a small neural-graph over a metric grid,
 * drawn with design-system tokens. Purely decorative.
 */
export function HeroVisual() {
  const layers = [
    [0.18, 0.34, 0.5, 0.66, 0.82],
    [0.28, 0.46, 0.64, 0.82],
    [0.4, 0.6],
    [0.5],
  ];
  const xs = [0.12, 0.4, 0.68, 0.9];

  return (
    <div aria-hidden className="relative">
      <div className="surface-card grid-pattern relative overflow-hidden p-6">
        <svg viewBox="0 0 100 78" className="h-auto w-full" role="presentation">
          {layers.slice(0, -1).map((layer, li) =>
            layer.map((y, i) =>
              layers[li + 1]!.map((y2, j) => (
                <line
                  key={`${li}-${i}-${j}`}
                  x1={xs[li]! * 100}
                  y1={y * 78}
                  x2={xs[li + 1]! * 100}
                  y2={y2 * 78}
                  stroke="var(--color-border)"
                  strokeWidth={0.35}
                />
              )),
            ),
          )}
          {layers.map((layer, li) =>
            layer.map((y, i) => (
              <circle
                key={`n-${li}-${i}`}
                cx={xs[li]! * 100}
                cy={y * 78}
                r={li === layers.length - 1 ? 3 : 2}
                fill={
                  li === layers.length - 1 ? "var(--color-primary)" : "var(--color-card)"
                }
                stroke="var(--color-primary)"
                strokeWidth={0.6}
                opacity={li === layers.length - 1 ? 1 : 0.8}
              />
            )),
          )}
        </svg>

        <div className="mt-6 grid grid-cols-3 gap-3">
          {[
            { k: "V(g)", v: "complexity" },
            { k: "E", v: "effort" },
            { k: "LoC", v: "size" },
          ].map((m) => (
            <div key={m.k} className="rounded-lg border border-border bg-card px-3 py-2">
              <p className="font-mono text-sm font-medium">{m.k}</p>
              <p className="text-[11px] text-muted-foreground">{m.v}</p>
            </div>
          ))}
        </div>

        <div className="mt-3 flex items-center justify-between rounded-lg border border-border bg-surface px-4 py-3">
          <span className="text-xs text-muted-foreground">Model output</span>
          <span className="flex items-center gap-2 text-sm font-semibold">
            <span className="size-2 rounded-full bg-success" />
            label + probability + SHAP
          </span>
        </div>
      </div>
    </div>
  );
}
