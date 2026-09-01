import { formatPercent } from "@/utils/format";
import { cn } from "@/lib/utils";

interface Props {
  /** Defect probability, 0..1 (from the backend). */
  probability: number;
  defective: boolean;
  size?: number;
}

export function ProbabilityGauge({ probability, defective, size = 168 }: Props) {
  const clamped = Math.min(Math.max(probability, 0), 1);
  const stroke = 12;
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const dash = circumference * clamped;

  return (
    <div
      className="relative shrink-0"
      style={{ width: size, height: size }}
      role="img"
      aria-label={`Defect probability ${formatPercent(clamped)}`}
    >
      <svg width={size} height={size} className="-rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          strokeWidth={stroke}
          className="stroke-secondary"
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={`${dash} ${circumference}`}
          className={cn(
            "transition-[stroke-dasharray] duration-700 ease-out",
            defective ? "stroke-destructive" : "stroke-success",
          )}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-3xl font-semibold tracking-tight">{formatPercent(clamped)}</span>
        <span className="text-xs text-muted-foreground">defect probability</span>
      </div>
    </div>
  );
}
