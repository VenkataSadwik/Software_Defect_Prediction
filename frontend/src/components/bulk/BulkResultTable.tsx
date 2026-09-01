import { ArrowUpDown, Search } from "lucide-react";
import { useMemo, useState } from "react";
import type { BulkPredictionRow } from "@/types";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { formatPercent } from "@/utils/format";

type SortKey = "record" | "probability";
const PAGE_SIZE = 10;

export function BulkResultTable({ rows }: { rows: BulkPredictionRow[] }) {
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<"all" | "DEFECTIVE" | "NON-DEFECTIVE">("all");
  const [sortKey, setSortKey] = useState<SortKey>("record");
  const [asc, setAsc] = useState(true);
  const [page, setPage] = useState(0);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const out = rows.filter((r) => {
      const matchesQuery = q === "" || String(r.record).toLowerCase().includes(q);
      const matchesFilter = filter === "all" || r.prediction === filter;
      return matchesQuery && matchesFilter;
    });
    out.sort((a, b) => {
      const dir = asc ? 1 : -1;
      if (sortKey === "probability") return (a.probability - b.probability) * dir;
      return String(a.record).localeCompare(String(b.record), undefined, { numeric: true }) * dir;
    });
    return out;
  }, [rows, query, filter, sortKey, asc]);

  const pageCount = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const current = Math.min(page, pageCount - 1);
  const visible = filtered.slice(current * PAGE_SIZE, current * PAGE_SIZE + PAGE_SIZE);

  const toggleSort = (key: SortKey) => {
    if (key === sortKey) setAsc((v) => !v);
    else {
      setSortKey(key);
      setAsc(true);
    }
    setPage(0);
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
            aria-hidden
          />
          <Input
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setPage(0);
            }}
            placeholder="Search records"
            aria-label="Search prediction records"
            className="pl-9"
          />
        </div>
        <Select
          value={filter}
          onValueChange={(v) => {
            setFilter(v as typeof filter);
            setPage(0);
          }}
        >
          <SelectTrigger className="sm:w-56" aria-label="Filter by prediction">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All predictions</SelectItem>
            <SelectItem value="DEFECTIVE">Defective only</SelectItem>
            <SelectItem value="NON-DEFECTIVE">Non-defective only</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="surface-card overflow-x-auto">
        <table className="w-full min-w-[640px] text-sm">
          <caption className="sr-only">Bulk prediction results</caption>
          <thead>
            <tr className="border-b border-border bg-surface text-left text-xs uppercase tracking-wide text-muted-foreground">
              <th scope="col" className="px-5 py-3">
                <button
                  type="button"
                  onClick={() => toggleSort("record")}
                  className="inline-flex items-center gap-1 hover:text-foreground"
                >
                  Record <ArrowUpDown className="size-3" aria-hidden />
                </button>
              </th>
              <th scope="col" className="px-5 py-3">
                Prediction
              </th>
              <th scope="col" className="px-5 py-3">
                <button
                  type="button"
                  onClick={() => toggleSort("probability")}
                  className="inline-flex items-center gap-1 hover:text-foreground"
                >
                  Defect Probability <ArrowUpDown className="size-3" aria-hidden />
                </button>
              </th>
              <th scope="col" className="px-5 py-3">
                Confidence
              </th>
            </tr>
          </thead>
          <tbody>
            {visible.map((row, i) => (
              <tr key={`${row.record}-${i}`} className="border-b border-border last:border-b-0">
                <td className="px-5 py-3 font-mono text-xs">{row.record}</td>
                <td className="px-5 py-3">
                  <Badge
                    variant={row.prediction === "DEFECTIVE" ? "destructive" : "secondary"}
                  >
                    {row.prediction}
                  </Badge>
                </td>
                <td className="px-5 py-3 font-mono">{formatPercent(row.probability)}</td>
                <td className="px-5 py-3 text-muted-foreground">{row.confidence}</td>
              </tr>
            ))}
            {visible.length === 0 ? (
              <tr>
                <td colSpan={4} className="px-5 py-10 text-center text-muted-foreground">
                  No records match the current search and filter.
                </td>
              </tr>
            ) : null}
          </tbody>
        </table>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 text-sm text-muted-foreground">
        <span>
          Showing {visible.length} of {filtered.length} records
        </span>
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            disabled={current === 0}
            onClick={() => setPage(current - 1)}
          >
            Previous
          </Button>
          <span className="text-xs">
            Page {current + 1} / {pageCount}
          </span>
          <Button
            variant="outline"
            size="sm"
            disabled={current >= pageCount - 1}
            onClick={() => setPage(current + 1)}
          >
            Next
          </Button>
        </div>
      </div>
    </div>
  );
}
