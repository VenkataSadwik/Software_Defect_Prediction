import { Info } from "lucide-react";
import type { FeatureDefinition } from "@/types";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";

interface FeatureInputProps {
  feature: FeatureDefinition;
  value: string;
  error?: string | undefined;
  onChange: (value: string) => void;
}

export function FeatureInput({ feature, value, error, onChange }: FeatureInputProps) {
  const id = `feature-${feature.name.replace(/[^a-zA-Z0-9]/g, "_")}`;
  const errorId = `${id}-error`;
  const descId = `${id}-desc`;

  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between gap-1.5">
        <div className="flex items-center gap-1.5">
          <Label htmlFor={id} className="font-mono text-sm">
            {feature.label}
          </Label>
          <Tooltip>
            <TooltipTrigger asChild>
              <button
                type="button"
                aria-label={`About ${feature.label}: ${feature.description}`}
                className="text-muted-foreground transition-colors hover:text-foreground"
              >
                <Info className="size-3.5" aria-hidden />
              </button>
            </TooltipTrigger>
            <TooltipContent>{feature.description}</TooltipContent>
          </Tooltip>
        </div>
        <span className="text-[11px] font-mono text-muted-foreground">
          {feature.minimum} – {feature.maximum}
        </span>
      </div>
      <Input
        id={id}
        inputMode="decimal"
        type="number"
        step="any"
        min={feature.minimum}
        max={feature.maximum}
        placeholder={`Range: ${feature.minimum} – ${feature.maximum}`}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        aria-describedby={error ? `${descId} ${errorId}` : descId}
        aria-invalid={Boolean(error)}
        className={cn(error && "border-destructive focus-visible:ring-destructive")}
      />
      <div className="flex items-center justify-between gap-2 text-xs text-muted-foreground">
        <p id={descId} className="truncate">
          {feature.description}
        </p>
        <span className="shrink-0 text-[11px] text-muted-foreground/80">
          Allowed: {feature.minimum} to {feature.maximum}
        </span>
      </div>
      {error ? (
        <p id={errorId} role="alert" className="text-xs font-medium text-destructive">
          {error}
        </p>
      ) : null}
    </div>

  );
}

export function FeatureGroup({
  title,
  description,
  index,
  children,
}: {
  title: string;
  description: string;
  index: number;
  children: React.ReactNode;
}) {
  return (
    <fieldset className="surface-card p-6">
      <legend className="sr-only">{title}</legend>
      <div className="mb-5 flex items-start gap-3">
        <span className="flex size-7 shrink-0 items-center justify-center rounded-md bg-primary/10 text-xs font-semibold text-primary">
          {index}
        </span>
        <div>
          <h2 className="text-base font-semibold">{title}</h2>
          <p className="text-sm text-muted-foreground">{description}</p>
        </div>
      </div>
      <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">{children}</div>
    </fieldset>
  );
}
