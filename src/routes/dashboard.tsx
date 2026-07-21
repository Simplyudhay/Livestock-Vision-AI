import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { Download, Search, Trash2 } from "lucide-react";
import {
  clearHistory,
  deleteEntry,
  loadHistory,
  toCsv,
  type HistoryEntry,
} from "@/lib/history";

export const Route = createFileRoute("/dashboard")({
  head: () => ({
    meta: [
      { title: "Dashboard — Livestock Vision AI" },
      {
        name: "description",
        content:
          "Prediction dashboard: statistics, recent inferences, filter and export your local classification history.",
      },
      { property: "og:title", content: "Dashboard — Livestock Vision AI" },
      {
        property: "og:description",
        content: "Prediction stats, recent inferences, filter, and CSV export.",
      },
    ],
  }),
  component: DashboardPage,
});

export default function DashboardPage() {
  const [history, setHistory] = useState<HistoryEntry[]>([]);
  const [filter, setFilter] = useState("");
  const [labelFilter, setLabelFilter] = useState<"all" | "cattle" | "buffalo">("all");

  useEffect(() => {
    setHistory(loadHistory());
  }, []);

  const rows = useMemo(() => {
    return history.filter((h) => {
      if (labelFilter !== "all" && h.label !== labelFilter) return false;
      if (!filter) return true;
      return (
        h.id.toLowerCase().includes(filter.toLowerCase()) ||
        h.label.toLowerCase().includes(filter.toLowerCase())
      );
    });
  }, [history, filter, labelFilter]);

  const today = useMemo(() => {
    const start = new Date();
    start.setHours(0, 0, 0, 0);
    return history.filter((h) => h.timestamp >= start.getTime()).length;
  }, [history]);

  const avgConf = useMemo(() => {
    if (history.length === 0) return 0;
    return history.reduce((s, h) => s + h.confidence, 0) / history.length;
  }, [history]);

  const download = () => {
    const csv = toCsv(rows);
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `livestock-vision-history-${Date.now()}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <main className="mx-auto max-w-7xl px-4 pt-6 pb-8 md:px-8">
      <header className="mb-6 flex flex-col justify-between gap-4 md:flex-row md:items-end">
        <div>
          <span className="mb-2 block text-[10px] font-bold uppercase tracking-[0.3em] text-gold">
            Dashboard
          </span>
          <h1 className="font-display text-4xl md:text-5xl">Prediction history</h1>
        </div>
        <div className="flex gap-2">
          <button
            onClick={download}
            disabled={rows.length === 0}
            className="inline-flex items-center gap-2 rounded-sm bg-emerald-deep px-4 py-2 text-[10px] font-bold uppercase tracking-widest text-cream hover:bg-emerald-mid disabled:opacity-40"
          >
            <Download className="size-3" /> Export CSV
          </button>
          <button
            onClick={() => {
              clearHistory();
              setHistory([]);
            }}
            disabled={history.length === 0}
            className="inline-flex items-center gap-2 rounded-sm border border-emerald-deep/20 px-4 py-2 text-[10px] font-bold uppercase tracking-widest hover:bg-emerald-deep/5 disabled:opacity-40"
          >
            <Trash2 className="size-3" /> Clear
          </button>
        </div>
      </header>

      <div className="mb-6 grid grid-cols-12 gap-4">
        <Stat label="Total predictions" value={String(history.length)} />
        <Stat label="Today" value={String(today)} />
        <Stat
          label="Average confidence"
          value={`${(avgConf * 100).toFixed(1)}%`}
        />
        <Stat label="Model accuracy" value="94.2%" />
      </div>

      {history.length === 0 ? (
        <div className="rounded-sm border border-emerald-deep/10 bg-paper p-12 text-center">
          <h3 className="mb-2 font-display text-2xl">No predictions yet</h3>
          <p className="mb-6 text-sm text-emerald-mid">
            Run your first classification to populate this dashboard.
          </p>
          <Link
            to="/classify"
            className="inline-flex rounded-sm bg-emerald-deep px-6 py-3 text-[10px] font-bold uppercase tracking-widest text-cream hover:bg-emerald-mid"
          >
            Open classifier
          </Link>
        </div>
      ) : (
        <div className="rounded-sm border border-emerald-deep/10 bg-paper">
          <div className="flex flex-col gap-3 border-b border-emerald-deep/5 p-4 md:flex-row md:items-center">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-emerald-mid" />
              <input
                value={filter}
                onChange={(e) => setFilter(e.target.value)}
                placeholder="Search by ID or class…"
                className="w-full rounded-sm border border-emerald-deep/10 bg-cream py-2 pr-3 pl-9 text-sm outline-none focus:border-gold"
              />
            </div>
            <div className="flex gap-1 rounded-sm border border-emerald-deep/10 bg-cream p-1 text-[10px] font-bold uppercase tracking-widest">
              {(["all", "cattle", "buffalo"] as const).map((v) => (
                <button
                  key={v}
                  onClick={() => setLabelFilter(v)}
                  className={
                    "rounded-sm px-3 py-1.5 transition-colors " +
                    (labelFilter === v
                      ? "bg-emerald-deep text-cream"
                      : "hover:bg-emerald-deep/5")
                  }
                >
                  {v}
                </button>
              ))}
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="border-b border-emerald-deep/5">
                  <Th>Thumb</Th>
                  <Th>ID</Th>
                  <Th>Class</Th>
                  <Th>Confidence</Th>
                  <Th>Latency</Th>
                  <Th>Timestamp</Th>
                  <Th>{""}</Th>
                </tr>
              </thead>
              <tbody className="divide-y divide-emerald-deep/5">
                {rows.map((r) => (
                  <tr key={r.id} className="hover:bg-cream/50">
                    <Td>
                      <img
                        src={r.thumbnail}
                        alt=""
                        width={40}
                        height={40}
                        className="size-10 rounded object-cover"
                      />
                    </Td>
                    <Td>
                      <span className="font-mono text-xs text-emerald-deep">{r.id}</span>
                    </Td>
                    <Td>
                      <span className="capitalize">{r.label}</span>
                    </Td>
                    <Td>
                      <span className="font-mono">
                        {(r.confidence * 100).toFixed(2)}%
                      </span>
                    </Td>
                    <Td>
                      <span className="font-mono text-xs">
                        {r.inferenceMs.toFixed(0)} ms
                      </span>
                    </Td>
                    <Td>
                      <span className="text-xs text-emerald-mid">
                        {new Date(r.timestamp).toLocaleString()}
                      </span>
                    </Td>
                    <Td>
                      <button
                        onClick={() => setHistory(deleteEntry(r.id))}
                        aria-label="Delete"
                        className="text-emerald-mid hover:text-destructive"
                      >
                        <Trash2 className="size-4" />
                      </button>
                    </Td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </main>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="col-span-6 rounded-sm border border-emerald-deep/10 bg-paper p-4 md:col-span-3">
      <div className="font-display text-3xl text-emerald-deep">{value}</div>
      <div className="mt-1 text-[10px] font-bold uppercase tracking-widest text-emerald-mid">
        {label}
      </div>
    </div>
  );
}

function Th({ children }: { children: React.ReactNode }) {
  return (
    <th className="px-6 py-3 text-[10px] font-bold uppercase tracking-widest text-emerald-mid">
      {children}
    </th>
  );
}
function Td({ children }: { children: React.ReactNode }) {
  return <td className="px-6 py-3 text-sm">{children}</td>;
}
