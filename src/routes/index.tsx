import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, ScanLine, Sparkles, Upload } from "lucide-react";
import heroBuffalo from "@/assets/hero-buffalo.jpg";
import heroCattle from "@/assets/hero-cattle.jpg";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Livestock Vision AI — Cattle & Buffalo Classification" },
      {
        name: "description",
        content:
          "AI-powered image classification for cattle and buffalo. Upload a photo, get instant species prediction with confidence, Grad-CAM explainability, and biological profile.",
      },
      { property: "og:title", content: "Livestock Vision AI — Cattle & Buffalo Classification" },
      {
        property: "og:description",
        content:
          "AI-powered image classification for cattle and buffalo. Upload a photo, get instant species prediction with confidence, Grad-CAM explainability, and biological profile.",
      },
    ],
  }),
  component: Home,
});

function Home() {
  return (
    <main className="mx-auto max-w-7xl px-4 pt-6 pb-8 md:px-8">
      <div className="grid auto-rows-min grid-cols-12 gap-4">
        {/* Hero */}
        <section className="animate-reveal col-span-12 flex min-h-[420px] flex-col justify-end overflow-hidden rounded-sm bg-emerald-deep p-8 text-cream md:col-span-8 md:p-12">
          <div
            className="absolute inset-0 opacity-30 mix-blend-luminosity"
            style={{
              backgroundImage: `url(${heroBuffalo})`,
              backgroundSize: "cover",
              backgroundPosition: "center right",
            }}
            aria-hidden
          />
          <div className="relative">
            <span className="mb-4 block text-[10px] font-bold uppercase tracking-[0.3em] text-gold">
              Field Intelligence v4.2
            </span>
            <h1 className="mb-6 font-display text-5xl leading-[0.95] text-balance md:text-7xl">
              AI-Based Cattle & Buffalo Classification
            </h1>
            <p className="mb-8 max-w-md text-lg leading-relaxed text-cream/80">
              Automated phenotype recognition for large-scale herd management
              and selective breeding — running entirely in your browser.
            </p>
            <div className="flex flex-wrap gap-3">
              <Link
                to="/classify"
                className="inline-flex items-center gap-2 rounded-sm bg-gold px-6 py-3 text-xs font-bold uppercase tracking-widest text-emerald-deep transition-colors hover:bg-cream"
              >
                Start scanning <ArrowRight className="size-4" />
              </Link>
              <Link
                to="/performance"
                className="rounded-sm border border-cream/20 px-6 py-3 text-xs font-bold uppercase tracking-widest hover:bg-cream/10"
              >
                Model metrics
              </Link>
            </div>
          </div>
        </section>

        {/* Upload tile */}
        <Link
          to="/classify"
          className="animate-reveal col-span-12 flex flex-col items-center justify-center rounded-sm border border-emerald-deep/10 bg-paper p-6 text-center transition-colors hover:border-gold/60 md:col-span-4"
          style={{ animationDelay: "80ms" }}
        >
          <div className="mb-4 grid size-20 place-items-center rounded-full border-2 border-dashed border-gold/40">
            <div className="grid size-12 place-items-center rounded-full bg-cream text-gold">
              <Upload className="size-5" />
            </div>
          </div>
          <h3 className="mb-2 text-lg font-bold">Upload subject</h3>
          <p className="mb-6 text-sm text-emerald-deep/60">
            Drag cattle or buffalo imagery here
            <br />
            or connect a field camera
          </p>
          <div className="w-full bg-cream p-4 text-left font-mono text-[10px] text-emerald-deep/50 leading-tight">
            INPUT_STREAM: <span className="text-emerald-mid">ACTIVE</span>
            <br />
            LATENCY: <span className="text-emerald-mid">~40ms</span>
            <br />
            MODEL: <span className="text-emerald-mid">MOBILENET V2</span>
          </div>
        </Link>

        {/* Sample prediction */}
        <section
          className="animate-reveal col-span-12 rounded-sm border border-emerald-deep/10 bg-paper p-8 md:col-span-6"
          style={{ animationDelay: "160ms" }}
        >
          <div className="mb-8 flex items-start justify-between">
            <div>
              <h2 className="mb-1 font-display text-3xl">Inference Result</h2>
              <p className="text-xs font-bold uppercase tracking-widest text-emerald-mid">
                Sample analysis
              </p>
            </div>
            <div className="rounded bg-emerald-deep px-3 py-1 font-display text-2xl text-cream">
              98.74<span className="ml-1 text-[10px] uppercase">% Conf</span>
            </div>
          </div>
          <div className="space-y-6">
            <ProbabilityBar label="Buffalo (Bubalus bubalis)" value={98.74} accent="gold" />
            <ProbabilityBar label="Cattle (Bos taurus)" value={1.26} accent="muted" />
          </div>
          <div className="mt-10 flex items-center gap-4 rounded bg-cream/50 p-4">
            <div className="grid size-10 place-items-center rounded bg-emerald-deep/10">
              <ScanLine className="size-4 text-emerald-mid" />
            </div>
            <div className="text-xs leading-tight">
              <span className="mb-1 block font-bold uppercase">
                Hardware acceleration
              </span>
              <span className="opacity-60">
                In-browser TensorFlow.js active (WebGL)
              </span>
            </div>
          </div>
        </section>

        {/* Info + stats stack */}
        <section
          className="animate-reveal col-span-12 grid grid-cols-2 gap-4 md:col-span-6"
          style={{ animationDelay: "240ms" }}
        >
          <div className="col-span-2 rounded-sm bg-emerald-mid p-6 text-cream">
            <h3 className="mb-4 font-display text-2xl">Specimen Details</h3>
            <div className="grid grid-cols-2 gap-x-8 gap-y-4">
              <Detail label="Scientific Name" value="Bubalus bubalis" italic />
              <Detail label="Weight Range" value="300 — 600 kg" />
              <Detail label="Avg Milk Yield" value="8 — 15 L / day" />
              <Detail label="Typical Lifespan" value="20 — 25 years" />
            </div>
          </div>
          <div className="rounded-sm bg-gold p-6 text-emerald-deep">
            <span className="font-display text-[32px] leading-none">94.2%</span>
            <span className="mt-2 block text-[10px] font-bold uppercase">
              Model accuracy
            </span>
          </div>
          <div className="rounded-sm border border-emerald-deep/10 bg-paper p-6">
            <span className="font-display text-[32px] leading-none text-emerald-deep">
              12k+
            </span>
            <span className="mt-2 block text-[10px] font-bold uppercase text-emerald-mid">
              Images trained
            </span>
          </div>
        </section>

        {/* Grad-CAM tile */}
        <section
          className="animate-reveal col-span-12 rounded-sm border border-emerald-deep/10 bg-paper p-4 md:col-span-4"
          style={{ animationDelay: "320ms" }}
        >
          <div className="relative mb-4 aspect-[4/3] overflow-hidden rounded">
            <img
              src={heroBuffalo}
              alt="Buffalo profile"
              className="size-full object-cover"
              loading="lazy"
              width={800}
              height={600}
            />
            <div
              className="absolute inset-0 mix-blend-overlay"
              style={{
                background:
                  "radial-gradient(circle at 55% 35%, rgba(249,115,22,0.75) 0%, rgba(234,179,8,0.5) 25%, transparent 55%)",
              }}
              aria-hidden
            />
            <div className="pointer-events-none absolute inset-0 border-2 border-gold/30" />
          </div>
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold uppercase tracking-widest">
              Grad-CAM heatmap
            </span>
            <span className="text-[10px] text-emerald-deep/40">
              Feature activation
            </span>
          </div>
        </section>

        {/* Dataset chart tile */}
        <section
          className="animate-reveal col-span-12 rounded-sm border border-emerald-deep/10 bg-paper p-6 md:col-span-8"
          style={{ animationDelay: "400ms" }}
        >
          <div className="mb-6 flex items-center justify-between">
            <h4 className="font-display text-xl">Dataset Distribution</h4>
            <div className="flex gap-4">
              <Legend color="bg-emerald-deep" label="Cattle" />
              <Legend color="bg-gold" label="Buffalo" />
            </div>
          </div>
          <div className="mb-4 flex h-32 items-end gap-2">
            {[
              [85, 60],
              [70, 45],
              [90, 55],
              [40, 70],
              [65, 95],
              [80, 55],
              [55, 85],
            ].map(([c, b], i) => (
              <div key={i} className="flex flex-1 flex-col gap-0.5">
                <div className="bg-gold" style={{ height: `${b * 0.5}px` }} />
                <div className="bg-emerald-deep" style={{ height: `${c * 0.5}px` }} />
              </div>
            ))}
          </div>
          <p className="border-t border-emerald-deep/5 pt-4 text-[11px] text-emerald-deep/40">
            Monthly image distribution across 12 field sites. Standard
            deviation within expected parameters for Q3.
          </p>
        </section>

        {/* Feature strip */}
        <section
          className="animate-reveal col-span-12 grid grid-cols-1 gap-4 md:grid-cols-3"
          style={{ animationDelay: "480ms" }}
        >
          <FeatureTile
            icon={<Sparkles className="size-4" />}
            title="Grad-CAM explainability"
            body="See which regions of the animal drove the model's decision — horns, muzzle, body texture."
          />
          <FeatureTile
            icon={<ScanLine className="size-4" />}
            title="Runs on your device"
            body="MobileNet V2 executes in-browser via TensorFlow.js. No image ever leaves your machine."
          />
          <FeatureTile
            icon={<Upload className="size-4" />}
            title="Batch & live capture"
            body="Drag-drop, webcam capture, and batch predictions with CSV export from your dashboard."
          />
        </section>

        {/* Second hero band — cattle image */}
        <section
          className="animate-reveal col-span-12 grid grid-cols-12 gap-4 overflow-hidden rounded-sm bg-paper"
          style={{ animationDelay: "560ms" }}
        >
          <img
            src={heroCattle}
            alt="Dairy cow in pasture"
            className="col-span-12 aspect-[16/9] w-full object-cover md:col-span-7 md:aspect-auto"
            loading="lazy"
            width={800}
            height={600}
          />
          <div className="col-span-12 flex flex-col justify-center p-8 md:col-span-5">
            <span className="mb-3 text-[10px] font-bold uppercase tracking-[0.3em] text-gold">
              Two classes, one model
            </span>
            <h3 className="mb-4 font-display text-3xl leading-tight">
              From dairy herd to research station.
            </h3>
            <p className="mb-6 text-sm leading-relaxed text-emerald-mid">
              Trained on curated cattle and buffalo imagery covering common
              breeds — Holstein, Jersey, Gir, Murrah, Nili-Ravi — for reliable
              field classification.
            </p>
            <Link
              to="/dataset"
              className="inline-flex w-fit items-center gap-2 border-b-2 border-emerald-deep pb-1 text-xs font-bold uppercase tracking-widest hover:text-gold hover:border-gold"
            >
              Explore dataset <ArrowRight className="size-3" />
            </Link>
          </div>
        </section>
      </div>
    </main>
  );
}

function ProbabilityBar({
  label,
  value,
  accent,
}: {
  label: string;
  value: number;
  accent: "gold" | "muted";
}) {
  return (
    <div>
      <div className="mb-2 flex justify-between text-xs font-bold uppercase">
        <span>{label}</span>
        <span className={accent === "gold" ? "text-gold" : ""}>
          {value.toFixed(2)}%
        </span>
      </div>
      <div className="h-3 overflow-hidden rounded-full bg-cream">
        <div
          className={
            "bar-fill h-full " +
            (accent === "gold" ? "bg-gold" : "bg-emerald-deep/10")
          }
          style={{ ["--target-width" as never]: `${value}%` }}
        />
      </div>
    </div>
  );
}

function Detail({
  label,
  value,
  italic,
}: {
  label: string;
  value: string;
  italic?: boolean;
}) {
  return (
    <div>
      <span className="block text-[10px] font-bold uppercase opacity-60">
        {label}
      </span>
      <span className={"text-sm " + (italic ? "italic" : "")}>{value}</span>
    </div>
  );
}

function Legend({ color, label }: { color: string; label: string }) {
  return (
    <div className="flex items-center gap-2">
      <div className={"size-2 rounded-full " + color} />
      <span className="text-[10px] font-bold uppercase">{label}</span>
    </div>
  );
}

function FeatureTile({
  icon,
  title,
  body,
}: {
  icon: React.ReactNode;
  title: string;
  body: string;
}) {
  return (
    <div className="rounded-sm border border-emerald-deep/10 bg-paper p-6">
      <div className="mb-4 grid size-10 place-items-center rounded bg-emerald-deep/5 text-emerald-mid">
        {icon}
      </div>
      <h4 className="mb-2 font-display text-lg">{title}</h4>
      <p className="text-sm leading-relaxed text-emerald-mid">{body}</p>
    </div>
  );
}
