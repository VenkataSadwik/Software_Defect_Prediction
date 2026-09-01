import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { Trash2, X } from "lucide-react";
import { toast } from "sonner";
import { PageHeader } from "@/components/common/PageHeader";
import { EmptyState } from "@/components/common/States";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { usePredictionHistory } from "@/hooks/usePredictionHistory";
import { formatDateTime, formatPercent } from "@/utils/format";

export const Route = createFileRoute("/history")({
  head: () => ({
    meta: [
      { title: "Prediction History — DefectAI" },
      {
        name: "description",
        content:
          "Review your previous single and bulk software defect predictions, including model, probability and timestamp.",
      },
      { property: "og:title", content: "Prediction History — DefectAI" },
      {
        property: "og:description",
        content: "Your recent defect prediction runs, stored locally in this browser.",
      },
    ],
  }),
  component: History,
});

type Filter = "all" | "Single" | "Bulk";

function History() {
  const { entries, clear, remove } = usePredictionHistory();
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<Filter>("all");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return entries.filter((e) => {
      if (filter !== "all" && e.type !== filter) return false;
      if (!q) return true;
      return (
        e.prediction.toLowerCase().includes(q) ||
        e.model.toLowerCase().includes(q) ||
        (e.details ?? "").toLowerCase().includes(q)
      );
    });
  }, [entries, filter, query]);

  return (
    <>
      <PageHeader
        eyebrow="Activity"
        title="Prediction History"
        subtitle="Your recent prediction runs, stored locally in this browser. Nothing is uploaded when you view this page."
        actions={
          entries.length > 0 ? (
            <Button
              variant="outline"
              onClick={() => {
                clear();
                toast.success("History cleared");
              }}
            >
              <Trash2 className="size-4" aria-hidden />
              Clear history
            </Button>
          ) : null
        }
      />

      <div className="mx-auto max-w-7xl space-y-6 px-4 py-12 sm:px-6 lg:px-8">
        {entries.length === 0 ? (
          <EmptyState
            title="No predictions yet"
            message="Run a single or bulk prediction and it will appear here."
            action={
              <div className="flex flex-wrap justify-center gap-3">
                <Button asChild>
                  <Link to="/predict">Single prediction</Link>
                </Button>
                <Button asChild variant="outline">
                  <Link to="/bulk">Bulk prediction</Link>
                </Button>
              </div>
            }
          />
        ) : (
          <>
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="w-full sm:max-w-sm">
                <label htmlFor="history-search" className="sr-only">
                  Search prediction history
                </label>
                <Input
                  id="history-search"
                  placeholder="Search by model, result or file…"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                />
              </div>
              <div className="flex gap-2" role="group" aria-label="Filter by prediction type">
                {(["all", "Single", "Bulk"] as Filter[]).map((f) => (
                  <Button
                    key={f}
                    size="sm"
                    variant={filter === f ? "default" : "outline"}
                    onClick={() => setFilter(f)}
                    aria-pressed={filter === f}
                  >
                    {f === "all" ? "All" : f}
                  </Button>
                ))}
              </div>
            </div>

            {filtered.length === 0 ? (
              <EmptyState
                title="No matching runs"
                message="Try a different search term or filter."
              />
            ) : (
              <div className="surface-card overflow-x-auto">
                <table className="w-full min-w-[720px] text-sm">
                  <caption className="sr-only">Prediction history</caption>
                  <thead>
                    <tr className="border-b border-border bg-surface text-left text-xs uppercase tracking-wide text-muted-foreground">
                      <th scope="col" className="px-5 py-3">Date &amp; time</th>
                      <th scope="col" className="px-5 py-3">Type</th>
                      <th scope="col" className="px-5 py-3">Result</th>
                      <th scope="col" className="px-5 py-3">Probability</th>
                      <th scope="col" className="px-5 py-3">Model</th>
                      <th scope="col" className="px-5 py-3">
                        <span className="sr-only">Actions</span>
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {filtered.map((e) => (
                      <tr key={e.id} className="border-b border-border last:border-b-0">
                        <td className="px-5 py-3 whitespace-nowrap text-muted-foreground">
                          {formatDateTime(e.timestamp)}
                        </td>
                        <td className="px-5 py-3">
                          <Badge variant="secondary">{e.type}</Badge>
                        </td>
                        <td className="px-5 py-3">
                          <span
                            className={
                              e.prediction.toUpperCase().includes("NON")
                                ? "font-medium text-success"
                                : e.prediction.toUpperCase() === "MIXED"
                                  ? "font-medium text-foreground"
                                  : "font-medium text-destructive"
                            }
                          >
                            {e.prediction}
                          </span>
                          {e.details ? (
                            <span className="block text-xs text-muted-foreground">{e.details}</span>
                          ) : null}
                        </td>
                        <td className="px-5 py-3 font-mono text-xs">
                          {Number.isFinite(e.probability) ? formatPercent(e.probability, 2) : "—"}
                        </td>
                        <td className="px-5 py-3">{e.model}</td>
                        <td className="px-5 py-3 text-right">
                          <Button
                            size="icon"
                            variant="ghost"
                            aria-label="Remove this entry"
                            onClick={() => remove(e.id)}
                          >
                            <X className="size-4" aria-hidden />
                          </Button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </>
        )}
      </div>
    </>
  );
}
