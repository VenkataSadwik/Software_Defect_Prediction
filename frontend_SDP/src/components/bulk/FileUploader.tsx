import { FileSpreadsheet, UploadCloud, X } from "lucide-react";
import { useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { formatFileSize } from "@/utils/format";
import { cn } from "@/lib/utils";

export interface FileValidation {
  status: "valid" | "warning" | "invalid";
  recordCount: number | null;
  messages: string[];
}

interface Props {
  file: File | null;
  validation: FileValidation | null;
  disabled?: boolean;
  onSelect: (file: File) => void;
  onClear: () => void;
}

const ACCEPTED = ".csv,.xlsx";

export function FileUploader({ file, validation, disabled, onSelect, onClear }: Props) {
  const [dragging, setDragging] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleFiles = (files: FileList | null) => {
    const picked = files?.[0];
    if (picked) onSelect(picked);
  };

  return (
    <div className="space-y-4">
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragging(false);
          if (!disabled) handleFiles(e.dataTransfer.files);
        }}
        className={cn(
          "surface-card flex flex-col items-center justify-center px-6 py-12 text-center transition-colors",
          dragging ? "border-primary bg-accent/60" : "border-dashed",
          disabled && "opacity-60",
        )}
      >
        <span className="flex size-12 items-center justify-center rounded-full bg-primary/10 text-primary">
          <UploadCloud className="size-6" aria-hidden />
        </span>
        <p className="mt-4 text-base font-semibold">Drag &amp; Drop your dataset here</p>
        <p className="mt-1 max-w-md text-sm text-muted-foreground">
          CSV or XLSX containing the original input feature columns, one software module per row.
          The <code className="font-mono text-xs">defects</code> target column is not required.
        </p>
        <input
          ref={inputRef}
          type="file"
          accept={ACCEPTED}
          className="sr-only"
          aria-label="Upload dataset file"
          disabled={disabled}
          onChange={(e) => handleFiles(e.target.files)}
        />
        <Button
          type="button"
          variant="outline"
          className="mt-5"
          disabled={disabled}
          onClick={() => inputRef.current?.click()}
        >
          Browse Files
        </Button>
      </div>

      {file ? (
        <div className="surface-card flex flex-wrap items-center gap-4 p-4">
          <span className="flex size-10 items-center justify-center rounded-lg bg-secondary text-muted-foreground">
            <FileSpreadsheet className="size-5" aria-hidden />
          </span>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-medium">{file.name}</p>
            <p className="text-xs text-muted-foreground">
              {formatFileSize(file.size)}
              {validation?.recordCount != null ? ` · ${validation.recordCount} records` : ""}
            </p>
          </div>
          <span
            className={cn(
              "rounded-full px-3 py-1 text-xs font-medium",
              validation?.status === "valid" && "bg-success/12 text-success",
              validation?.status === "warning" && "bg-warning/15 text-warning-foreground",
              validation?.status === "invalid" && "bg-destructive/10 text-destructive",
              !validation && "bg-secondary text-muted-foreground",
            )}
          >
            {validation?.status === "valid"
              ? "Validated"
              : validation?.status === "warning"
                ? "Check warnings"
                : validation?.status === "invalid"
                  ? "Invalid file"
                  : "Pending"}
          </span>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            aria-label="Remove file"
            onClick={onClear}
            disabled={disabled}
          >
            <X className="size-4" aria-hidden />
          </Button>
        </div>
      ) : null}

      {validation && validation.messages.length > 0 ? (
        <ul
          className={cn(
            "space-y-1.5 rounded-lg border p-4 text-sm",
            validation.status === "invalid"
              ? "border-destructive/30 bg-destructive/5 text-destructive"
              : "border-warning/40 bg-warning/10 text-foreground/85",
          )}
        >
          {validation.messages.map((m) => (
            <li key={m}>{m}</li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}
