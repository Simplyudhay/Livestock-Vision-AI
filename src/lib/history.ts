import type { AnimalKey } from "./animal-info";

export interface HistoryEntry {
  id: string;
  timestamp: number;
  label: AnimalKey;
  confidence: number;
  inferenceMs: number;
  thumbnail: string; // data URL, small
}

const KEY = "lvai:history:v1";
const MAX = 50;

export function loadHistory(): HistoryEntry[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as HistoryEntry[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveEntry(entry: HistoryEntry): HistoryEntry[] {
  const list = loadHistory();
  const next = [entry, ...list].slice(0, MAX);
  if (typeof window !== "undefined") {
    window.localStorage.setItem(KEY, JSON.stringify(next));
  }
  return next;
}

export function deleteEntry(id: string): HistoryEntry[] {
  const next = loadHistory().filter((e) => e.id !== id);
  if (typeof window !== "undefined") {
    window.localStorage.setItem(KEY, JSON.stringify(next));
  }
  return next;
}

export function clearHistory() {
  if (typeof window !== "undefined") window.localStorage.removeItem(KEY);
}

export function toCsv(rows: HistoryEntry[]): string {
  const header = ["id", "timestamp", "label", "confidence", "inference_ms"];
  const body = rows.map((r) =>
    [r.id, new Date(r.timestamp).toISOString(), r.label, r.confidence.toFixed(4), r.inferenceMs.toFixed(2)].join(",")
  );
  return [header.join(","), ...body].join("\n");
}
