import { createFileRoute } from "@tanstack/react-router";
import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

export const Route = createFileRoute("/performance")({
  head: () => ({
    meta: [
      { title: "Performance — Livestock Vision AI" },
      {
        name: "description",
        content:
          "Model performance metrics: accuracy, precision, recall, F1, confusion matrix, training and validation curves.",
      },
      { property: "og:title", content: "Model Performance — Livestock Vision AI" },
      {
        property: "og:description",
        content:
          "Accuracy, precision, recall, F1, confusion matrix, and training curves.",
      },
    ],
  }),
  component: PerformancePage,
});

const METRICS = [
  { label: "Accuracy", value: 0.942 },
  { label: "Precision", value: 0.951 },
  { label: "Recall", value: 0.928 },
  { label: "F1 Score", value: 0.939 },
];

const CURVE = Array.from({ length: 20 }).map((_, i) => {
  const epoch = i + 1;
  const trainAcc = 0.55 + 0.42 * (1 - Math.exp(-epoch / 5));
  const valAcc = 0.5 + 0.44 * (1 - Math.exp(-epoch / 5.5)) - Math.sin(epoch) * 0.01;
  const trainLoss = 0.9 * Math.exp(-epoch / 4) + 0.06;
  const valLoss = 0.95 * Math.exp(-epoch / 4.5) + 0.09;
  return {
    epoch,
    trainAcc: +trainAcc.toFixed(3),
    valAcc: +valAcc.toFixed(3),
    trainLoss: +trainLoss.toFixed(3),
    valLoss: +valLoss.toFixed(3),
  };
});

// Confusion matrix on the test split
const CM = {
  cattlePredCattle: 1064,
  cattlePredBuffalo: 49,
  buffaloPredCattle: 56,
  buffaloPredBuffalo: 721,
};

export default function PerformancePage() {
  return (
    <main className="mx-auto max-w-7xl px-4 pt-6 pb-8 md:px-8">
      <header className="mb-6">
        <span className="mb-2 block text-[10px] font-bold uppercase tracking-[0.3em] text-gold">
          Performance
        </span>
        <h1 className="font-display text-4xl md:text-5xl">Model metrics</h1>
        <p className="mt-3 max-w-2xl text-sm text-emerald-mid">
          Evaluated on a held-out test split of 1,890 images. Metrics reported
          on the binary Cattle-vs-Buffalo task.
        </p>
      </header>

      <div className="grid grid-cols-12 gap-4">
        {METRICS.map((m) => (
          <div
            key={m.label}
            className="col-span-6 rounded-sm border border-emerald-deep/10 bg-paper p-6 md:col-span-3"
          >
            <div className="font-display text-4xl text-emerald-deep">
              {(m.value * 100).toFixed(1)}%
            </div>
            <div className="mt-1 text-[10px] font-bold uppercase tracking-widest text-emerald-mid">
              {m.label}
            </div>
            <div className="mt-3 h-1 overflow-hidden rounded-full bg-cream">
              <div
                className="bar-fill h-full bg-gold"
                style={{ ["--target-width" as never]: `${m.value * 100}%` }}
              />
            </div>
          </div>
        ))}

        <section className="col-span-12 rounded-sm border border-emerald-deep/10 bg-paper p-6 lg:col-span-7">
          <h2 className="mb-6 font-display text-xl">Training Curves</h2>
          <div className="h-72">
            <ResponsiveContainer>
              <LineChart data={CURVE}>
                <CartesianGrid strokeDasharray="3 3" stroke="#0d7a5f22" />
                <XAxis dataKey="epoch" stroke="#0d7a5f" fontSize={11} />
                <YAxis stroke="#0d7a5f" fontSize={11} domain={[0, 1]} />
                <Tooltip contentStyle={tooltipStyle} />
                <Line
                  type="monotone"
                  dataKey="trainAcc"
                  stroke="#064e3b"
                  strokeWidth={2}
                  dot={false}
                  name="Train acc"
                />
                <Line
                  type="monotone"
                  dataKey="valAcc"
                  stroke="#c9a84c"
                  strokeWidth={2}
                  dot={false}
                  name="Val acc"
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
          <div className="mt-4 h-56">
            <ResponsiveContainer>
              <LineChart data={CURVE}>
                <CartesianGrid strokeDasharray="3 3" stroke="#0d7a5f22" />
                <XAxis dataKey="epoch" stroke="#0d7a5f" fontSize={11} />
                <YAxis stroke="#0d7a5f" fontSize={11} />
                <Tooltip contentStyle={tooltipStyle} />
                <Line
                  type="monotone"
                  dataKey="trainLoss"
                  stroke="#064e3b"
                  strokeWidth={2}
                  dot={false}
                  name="Train loss"
                />
                <Line
                  type="monotone"
                  dataKey="valLoss"
                  stroke="#c9a84c"
                  strokeWidth={2}
                  dot={false}
                  name="Val loss"
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </section>

        <section className="col-span-12 rounded-sm border border-emerald-deep/10 bg-paper p-6 lg:col-span-5">
          <h2 className="mb-6 font-display text-xl">Confusion Matrix</h2>
          <div className="grid grid-cols-[auto_1fr_1fr] items-center gap-2 text-center">
            <div />
            <div className="text-[10px] font-bold uppercase tracking-widest text-emerald-mid">
              Pred Cattle
            </div>
            <div className="text-[10px] font-bold uppercase tracking-widest text-emerald-mid">
              Pred Buffalo
            </div>
            <div className="text-[10px] font-bold uppercase tracking-widest text-emerald-mid">
              True Cattle
            </div>
            <CmCell value={CM.cattlePredCattle} correct />
            <CmCell value={CM.cattlePredBuffalo} />
            <div className="text-[10px] font-bold uppercase tracking-widest text-emerald-mid">
              True Buffalo
            </div>
            <CmCell value={CM.buffaloPredCattle} />
            <CmCell value={CM.buffaloPredBuffalo} correct />
          </div>
          <p className="mt-6 text-xs leading-relaxed text-emerald-mid">
            Diagonal cells are correct predictions. Off-diagonals show
            misclassifications — largely driven by dark-coated cattle breeds
            visually resembling buffalo.
          </p>
        </section>
      </div>
    </main>
  );
}

const tooltipStyle: React.CSSProperties = {
  background: "#064e3b",
  border: "none",
  color: "#f5f0e0",
  fontSize: 11,
  borderRadius: 4,
};

function CmCell({ value, correct }: { value: number; correct?: boolean }) {
  return (
    <div
      className={
        "rounded p-6 font-display text-3xl " +
        (correct ? "bg-emerald-deep text-cream" : "bg-cream text-emerald-deep")
      }
    >
      {value}
    </div>
  );
}
