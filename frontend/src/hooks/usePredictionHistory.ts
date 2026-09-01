import { useCallback, useEffect, useState } from "react";
import type { HistoryEntry } from "@/types";

/**
 * Local prediction history.
 * Stored in localStorage for now; swap the read/write helpers for backend
 * calls when a database is added — the hook API stays the same.
 */
const STORAGE_KEY = "defectai.history.v1";
const MAX_ENTRIES = 200;

function read(): HistoryEntry[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as HistoryEntry[]) : [];
  } catch {
    return [];
  }
}

function write(entries: HistoryEntry[]) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(entries.slice(0, MAX_ENTRIES)));
  } catch {
    /* storage unavailable */
  }
}

export function addHistoryEntry(entry: Omit<HistoryEntry, "id" | "timestamp">) {
  if (typeof window === "undefined") return;
  const full: HistoryEntry = {
    ...entry,
    id: crypto.randomUUID(),
    timestamp: new Date().toISOString(),
  };
  write([full, ...read()]);
  window.dispatchEvent(new CustomEvent("defectai:history-changed"));
}

export function usePredictionHistory() {
  const [entries, setEntries] = useState<HistoryEntry[]>([]);
  const [hydrated, setHydrated] = useState(false);

  const refresh = useCallback(() => setEntries(read()), []);

  useEffect(() => {
    refresh();
    setHydrated(true);
    const handler = () => refresh();
    window.addEventListener("defectai:history-changed", handler);
    window.addEventListener("storage", handler);
    return () => {
      window.removeEventListener("defectai:history-changed", handler);
      window.removeEventListener("storage", handler);
    };
  }, [refresh]);

  const clear = useCallback(() => {
    write([]);
    setEntries([]);
  }, []);

  const remove = useCallback((id: string) => {
    const next = read().filter((e) => e.id !== id);
    write(next);
    setEntries(next);
  }, []);

  return { entries, hydrated, clear, remove, refresh };
}
