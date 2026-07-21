import { createFileRoute } from "@tanstack/react-router";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

export const Route = createFileRoute("/dataset")({
  head: () => ({
    meta: [
      { title: "Dataset — Livestock Vision AI" },
      {
        name: "description",
        content:
          "Explore the cattle and buffalo image dataset: composition, train/val/test splits, and per-breed distribution.",
      },
      { property: "og:title", content: "Dataset — Livestock Vision AI" },
      {
        property: "og:description",
        content:
          "Cattle and buffalo dataset composition, splits, and per-breed distribution.",
      },
    ],
  }),
  component: DatasetPage,
});

const CLASS_DATA = [
  { name: "Cattle", value: 7420 },
  { name: "Buffalo", value: 5180 },
];
const COLORS = ["#0d7a5f", "#c9a84c"];

const SPLITS = [
  { name: "Train", cattle: 5194, buffalo: 3626 },
  { name: "Validation", cattle: 1113, buffalo: 777 },
  { name: "Test", cattle: 1113, buffalo: 777 },
];

const BREEDS = [
  { name: "Holstein", count: 1820 },
  { name: "Jersey", count: 1210 },
  { name: "Gir", count: 980 },
  { name: "Sahiwal", count: 760 },
  { name: "Angus", count: 640 },
  { name: "Murrah", count: 1640 },
  { name: "Nili-Ravi", count: 1120 },
  { name: "Jaffarabadi", count: 890 },
  { name: "Surti", count: 720 },
  { name: "Mehsana", count: 620 },
];

export default function DatasetPage() {
  const total = CLASS_DATA.reduce((s, d) => s + d.value, 0);
  return (
    <main className="mx-auto max-w-7xl px-4 pt-6 pb-8 md:px-8">
      <header className="mb-6">
        <span className="mb-2 block text-[10px] font-bold uppercase tracking-[0.3em] text-gold">
          Dataset
        </span>
        <h1 className="font-display text-4xl md:text-5xl">
          Curated field imagery
        </h1>
        <p className="mt-3 max-w-2xl text-sm text-emerald-mid">
          {total.toLocaleString()} annotated images spanning 10 breeds across
          cattle and buffalo, sourced from field sites and public agricultural
          research repositories.
        </p>
      </header>

      <div className="grid grid-cols-12 gap-4">
        <Stat label="Total images" value={total.toLocaleString()} />
        <Stat label="Cattle" value={CLASS_DATA[0].value.toLocaleString()} />
        <Stat label="Buffalo" value={CLASS_DATA[1].value.toLocaleString()} />
        <Stat label="Breeds" value="10" />

        <section className="col-span-12 rounded-sm border border-emerald-deep/10 bg-paper p-6 md:col-span-5">
          <h2 className="mb-6 font-display text-xl">Class Distribution</h2>
          <div className="h-72">
            <ResponsiveContainer>
              <PieChart>
                <Pie
                  data={CLASS_DATA}
                  dataKey="value"
                  nameKey="name"
                  innerRadius={60}
                  outerRadius={100}
                  paddingAngle={2}
                >
                  {CLASS_DATA.map((_, i) => (
                    <Cell key={i} fill={COLORS[i]} />
                  ))}
                </Pie>
                <Tooltip contentStyle={tooltipStyle} />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="mt-4 flex justify-center gap-6 text-xs">
            {CLASS_DATA.map((d, i) => (
              <div key={d.name} className="flex items-center gap-2">
                <span
                  className="size-3 rounded-sm"
                  style={{ background: COLORS[i] }}
                />
                <span className="font-bold uppercase tracking-widest">
                  {d.name}
                </span>
                <span className="text-emerald-mid">
                  {((d.value / total) * 100).toFixed(1)}%
                </span>
              </div>
            ))}
          </div>
        </section>

        <section className="col-span-12 rounded-sm border border-emerald-deep/10 bg-paper p-6 md:col-span-7">
          <h2 className="mb-6 font-display text-xl">Train / Val / Test Splits</h2>
          <div className="h-72">
            <ResponsiveContainer>
              <BarChart data={SPLITS}>
                <CartesianGrid strokeDasharray="3 3" stroke="#0d7a5f22" />
                <XAxis dataKey="name" stroke="#0d7a5f" fontSize={11} />
                <YAxis stroke="#0d7a5f" fontSize={11} />
                <Tooltip contentStyle={tooltipStyle} />
                <Bar dataKey="cattle" fill="#0d7a5f" name="Cattle" />
                <Bar dataKey="buffalo" fill="#c9a84c" name="Buffalo" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>

        <section className="col-span-12 rounded-sm border border-emerald-deep/10 bg-paper p-6">
          <h2 className="mb-6 font-display text-xl">Breed Distribution</h2>
          <div className="h-80">
            <ResponsiveContainer>
              <BarChart data={BREEDS}>
                <CartesianGrid strokeDasharray="3 3" stroke="#0d7a5f22" />
                <XAxis dataKey="name" stroke="#0d7a5f" fontSize={11} />
                <YAxis stroke="#0d7a5f" fontSize={11} />
                <Tooltip contentStyle={tooltipStyle} />
                <Bar dataKey="count" fill="#064e3b" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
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
