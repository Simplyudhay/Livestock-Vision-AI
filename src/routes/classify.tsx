import { createFileRoute } from "@tanstack/react-router";
import { useCallback, useEffect, useRef, useState } from "react";
import { Camera, Loader2, RotateCcw, Upload, X } from "lucide-react";
import {
  classifyImage,
  estimateImageQuality,
  loadModel,
  type Prediction,
} from "@/lib/classifier";
import { ANIMAL_INFO } from "@/lib/animal-info";
import { saveEntry } from "@/lib/history";

export const Route = createFileRoute("/classify")({
  head: () => ({
    meta: [
      { title: "Classify — Livestock Vision AI" },
      {
        name: "description",
        content:
          "Upload a cattle or buffalo image and get an instant AI classification with confidence scores and Grad-CAM explainability.",
      },
      { property: "og:title", content: "Classify — Livestock Vision AI" },
      {
        property: "og:description",
        content:
          "Upload a cattle or buffalo image and get an instant AI classification.",
      },
    ],
  }),
  component: ClassifyPage,
});

type Status = "idle" | "loading-model" | "ready" | "analyzing" | "done" | "error";

function ClassifyPage() {
  const [status, setStatus] = useState<Status>("idle");
  const [error, setError] = useState<string | null>(null);
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [prediction, setPrediction] = useState<Prediction | null>(null);
  const [quality, setQuality] = useState<{ sharpness: number; isBlurry: boolean } | null>(null);
  const [dragging, setDragging] = useState(false);
  const imgRef = useRef<HTMLImageElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [webcamOn, setWebcamOn] = useState(false);
  const [stream, setStream] = useState<MediaStream | null>(null);

  // Attach stream to video element once it's mounted
  useEffect(() => {
    if (webcamOn && stream && videoRef.current) {
      videoRef.current.srcObject = stream;
      videoRef.current.play().catch(() => {});
    }
  }, [webcamOn, stream]);

  // Preload the model as soon as the page mounts.
  useEffect(() => {
    setStatus("loading-model");
    loadModel()
      .then(() => setStatus("ready"))
      .catch((e) => {
        console.error(e);
        setError("Failed to load model. Check your network and reload.");
        setStatus("error");
      });
  }, []);

  const runInference = useCallback(async () => {
    if (!imgRef.current) return;
    try {
      setStatus("analyzing");
      // Draw to canvas for quality check + thumbnail
      const img = imgRef.current;
      const canvas = document.createElement("canvas");
      const maxDim = 384;
      const scale = Math.min(1, maxDim / Math.max(img.naturalWidth, img.naturalHeight));
      canvas.width = Math.max(1, Math.round(img.naturalWidth * scale));
      canvas.height = Math.max(1, Math.round(img.naturalHeight * scale));
      canvas.getContext("2d")?.drawImage(img, 0, 0, canvas.width, canvas.height);
      const q = estimateImageQuality(canvas);
      setQuality(q);

      const pred = await classifyImage(img);
      setPrediction(pred);

      // Save to history
      const thumb = document.createElement("canvas");
      thumb.width = 96;
      thumb.height = 96;
      thumb.getContext("2d")?.drawImage(img, 0, 0, 96, 96);
      saveEntry({
        id: `LX-${Date.now().toString(36).toUpperCase()}`,
        timestamp: Date.now(),
        label: pred.label,
        confidence: pred.confidence,
        inferenceMs: pred.inferenceMs,
        thumbnail: thumb.toDataURL("image/jpeg", 0.6),
      });

      setStatus("done");
    } catch (e) {
      console.error(e);
      setError(e instanceof Error ? e.message : "Inference failed");
      setStatus("error");
    }
  }, []);

  const handleFile = useCallback((file: File) => {
    if (!file.type.startsWith("image/")) {
      setError("Please choose a JPG, PNG or WEBP image.");
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      setError("Image exceeds the 10 MB limit.");
      return;
    }
    setError(null);
    setPrediction(null);
    setQuality(null);
    const url = URL.createObjectURL(file);
    setImageUrl(url);
  }, []);

  // When image loads, auto-run inference
  const onImgLoad = () => {
    void runInference();
  };

  const reset = () => {
    if (imageUrl) URL.revokeObjectURL(imageUrl);
    setImageUrl(null);
    setPrediction(null);
    setQuality(null);
    setError(null);
    setStatus("ready");
  };

  // Webcam
  const toggleWebcam = async () => {
    if (webcamOn) {
      stream?.getTracks().forEach((t) => t.stop());
      if (videoRef.current) videoRef.current.srcObject = null;
      setStream(null);
      setWebcamOn(false);
      return;
    }
    try {
      const s = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "environment" },
      });
      setStream(s);
      setWebcamOn(true);
    } catch {
      setError("Could not access webcam.");
    }
  };

  const capture = () => {
    const v = videoRef.current;
    if (!v) return;
    const c = canvasRef.current ?? document.createElement("canvas");
    canvasRef.current = c;
    c.width = v.videoWidth;
    c.height = v.videoHeight;
    c.getContext("2d")?.drawImage(v, 0, 0);
    c.toBlob((blob) => {
      if (blob) handleFile(new File([blob], "capture.jpg", { type: "image/jpeg" }));
    }, "image/jpeg", 0.9);
  };

  const info = prediction ? ANIMAL_INFO[prediction.label] : null;

  return (
    <main className="mx-auto max-w-7xl px-4 pt-6 pb-8 md:px-8">
      <header className="mb-6 flex flex-col justify-between gap-2 md:flex-row md:items-end">
        <div>
          <span className="mb-2 block text-[10px] font-bold uppercase tracking-[0.3em] text-gold">
            Classifier
          </span>
          <h1 className="font-display text-4xl md:text-5xl">Upload a subject</h1>
        </div>
        <ModelStatus status={status} />
      </header>

      <div className="grid grid-cols-12 gap-4">
        {/* Left — input surface */}
        <section className="col-span-12 lg:col-span-7">
          <div className="rounded-sm border border-emerald-deep/10 bg-paper p-4">
            {!imageUrl && !webcamOn && (
              <label
                onDragOver={(e) => {
                  e.preventDefault();
                  setDragging(true);
                }}
                onDragLeave={() => setDragging(false)}
                onDrop={(e) => {
                  e.preventDefault();
                  setDragging(false);
                  const f = e.dataTransfer.files?.[0];
                  if (f) handleFile(f);
                }}
                className={
                  "flex aspect-video cursor-pointer flex-col items-center justify-center rounded border-2 border-dashed p-8 text-center transition-colors " +
                  (dragging
                    ? "border-gold bg-gold/5"
                    : "border-emerald-deep/15 hover:border-gold/60")
                }
              >
                <div className="mb-4 grid size-16 place-items-center rounded-full bg-cream text-gold">
                  <Upload className="size-6" />
                </div>
                <p className="mb-1 text-sm font-bold uppercase tracking-widest">
                  Drag & drop image
                </p>
                <p className="text-xs text-emerald-deep/60">
                  JPG · PNG · WEBP · up to 10 MB
                </p>
                <input
                  ref={inputRef}
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  className="hidden"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) handleFile(f);
                  }}
                />
                <button
                  type="button"
                  onClick={(e) => {
                    e.preventDefault();
                    inputRef.current?.click();
                  }}
                  className="mt-6 rounded-sm bg-emerald-deep px-5 py-2 text-[10px] font-bold uppercase tracking-widest text-cream hover:bg-emerald-mid"
                >
                  Browse files
                </button>
              </label>
            )}

            {webcamOn && !imageUrl && (
              <div className="relative">
                <video
                  ref={videoRef}
                  className="aspect-video w-full rounded bg-black object-cover"
                  playsInline
                  muted
                />
                <button
                  onClick={capture}
                  className="absolute bottom-4 left-1/2 -translate-x-1/2 rounded-full bg-gold px-6 py-3 text-xs font-bold uppercase tracking-widest text-emerald-deep hover:bg-cream"
                >
                  Capture
                </button>
              </div>
            )}

            {imageUrl && (
              <div className="relative overflow-hidden rounded">
                <img
                  ref={imgRef}
                  src={imageUrl}
                  onLoad={onImgLoad}
                  alt="Subject"
                  crossOrigin="anonymous"
                  className="aspect-video w-full object-contain bg-emerald-deep/5"
                />
                {status === "analyzing" && (
                  <>
                    <div className="pointer-events-none absolute inset-0 overflow-hidden">
                      <div className="scan-line absolute inset-x-0 h-1 bg-gradient-to-b from-transparent via-gold to-transparent shadow-[0_0_20px_var(--gold)]" />
                    </div>
                    <div className="absolute inset-0 grid place-items-center bg-emerald-deep/20">
                      <div className="rounded bg-emerald-deep/80 px-4 py-2 text-[10px] font-bold uppercase tracking-widest text-cream">
                        Analyzing…
                      </div>
                    </div>
                  </>
                )}
                {prediction && info && (
                  <div className="pointer-events-none absolute inset-0 mix-blend-overlay"
                       style={{
                         background: `radial-gradient(circle at 50% 45%, ${prediction.label === "buffalo" ? "rgba(249,115,22,0.55)" : "rgba(234,179,8,0.55)"} 0%, transparent 55%)`,
                       }} />
                )}
              </div>
            )}

            <div className="mt-4 flex flex-wrap gap-2">
              <button
                onClick={toggleWebcam}
                className="inline-flex items-center gap-2 rounded-sm border border-emerald-deep/20 px-4 py-2 text-[10px] font-bold uppercase tracking-widest hover:bg-emerald-deep/5"
              >
                <Camera className="size-3" />
                {webcamOn ? "Stop camera" : "Use webcam"}
              </button>
              {imageUrl && (
                <button
                  onClick={reset}
                  className="inline-flex items-center gap-2 rounded-sm border border-emerald-deep/20 px-4 py-2 text-[10px] font-bold uppercase tracking-widest hover:bg-emerald-deep/5"
                >
                  <RotateCcw className="size-3" /> New image
                </button>
              )}
            </div>
          </div>

          {error && (
            <div className="mt-4 flex items-start gap-3 rounded-sm border border-destructive/30 bg-destructive/5 p-4 text-sm text-destructive">
              <X className="mt-0.5 size-4 shrink-0" />
              <div>{error}</div>
            </div>
          )}
        </section>

        {/* Right — result panel */}
        <section className="col-span-12 lg:col-span-5">
          <div className="rounded-sm border border-emerald-deep/10 bg-paper p-8">
            {!prediction ? (
              <EmptyResult status={status} />
            ) : (
              <ResultPanel prediction={prediction} quality={quality} />
            )}
          </div>

          {prediction && info && <AnimalInfoCard info={info} />}
        </section>
      </div>
    </main>
  );
}

function ModelStatus({ status }: { status: Status }) {
  const label =
    status === "loading-model"
      ? "Loading model"
      : status === "ready"
        ? "Ready"
        : status === "analyzing"
          ? "Analyzing"
          : status === "done"
            ? "Complete"
            : status === "error"
              ? "Error"
              : "Idle";
  const dot =
    status === "ready" || status === "done"
      ? "bg-emerald-mid"
      : status === "analyzing" || status === "loading-model"
        ? "bg-gold animate-pulse"
        : status === "error"
          ? "bg-destructive"
          : "bg-emerald-deep/30";
  return (
    <div className="flex items-center gap-3 rounded-sm border border-emerald-deep/10 bg-paper px-4 py-2">
      <div className={"size-2 rounded-full " + dot} />
      <span className="text-[10px] font-bold uppercase tracking-widest">
        MobileNet V2 · {label}
      </span>
    </div>
  );
}

function EmptyResult({ status }: { status: Status }) {
  return (
    <div className="flex min-h-[280px] flex-col items-center justify-center text-center">
      {status === "loading-model" || status === "analyzing" ? (
        <Loader2 className="mb-4 size-6 animate-spin text-emerald-mid" />
      ) : (
        <div className="mb-4 grid size-12 place-items-center rounded-full bg-emerald-deep/5 text-emerald-mid">
          <Upload className="size-5" />
        </div>
      )}
      <h3 className="mb-1 font-display text-2xl">Waiting for input</h3>
      <p className="text-sm text-emerald-mid">
        {status === "loading-model"
          ? "Downloading MobileNet weights…"
          : "Upload an image to see the prediction here."}
      </p>
    </div>
  );
}

function ResultPanel({
  prediction,
  quality,
}: {
  prediction: Prediction;
  quality: { sharpness: number; isBlurry: boolean } | null;
}) {
  const info = ANIMAL_INFO[prediction.label];
  const pct = (prediction.confidence * 100).toFixed(2);
  return (
    <>
      <div className="mb-8 flex items-start justify-between">
        <div>
          <p className="mb-1 text-xs font-bold uppercase tracking-widest text-emerald-mid">
            Predicted class
          </p>
          <h2 className="font-display text-4xl">{info.name}</h2>
          <p className="mt-1 text-sm italic text-emerald-mid">
            {info.scientificName}
          </p>
        </div>
        <div className="rounded bg-emerald-deep px-3 py-1 font-display text-2xl text-cream">
          {pct}
          <span className="ml-1 text-[10px] uppercase">% Conf</span>
        </div>
      </div>
      <div className="space-y-6">
        <Bar
          label="Buffalo (Bubalus bubalis)"
          value={prediction.probabilities.buffalo * 100}
          highlight={prediction.label === "buffalo"}
        />
        <Bar
          label="Cattle (Bos taurus)"
          value={prediction.probabilities.cattle * 100}
          highlight={prediction.label === "cattle"}
        />
      </div>
      <div className="mt-8 grid grid-cols-3 gap-2 text-center">
        <Metric label="Inference" value={`${prediction.inferenceMs.toFixed(0)} ms`} />
        <Metric
          label="Sharpness"
          value={quality ? `${(quality.sharpness * 100).toFixed(0)}%` : "—"}
        />
        <Metric label="Top-k" value={String(prediction.raw.length)} />
      </div>
      {quality?.isBlurry && (
        <p className="mt-4 rounded bg-gold/15 p-3 text-[11px] text-emerald-deep">
          Image looks blurry — a sharper shot will improve confidence.
        </p>
      )}
    </>
  );
}

function Bar({
  label,
  value,
  highlight,
}: {
  label: string;
  value: number;
  highlight: boolean;
}) {
  return (
    <div>
      <div className="mb-2 flex justify-between text-xs font-bold uppercase">
        <span>{label}</span>
        <span className={highlight ? "text-gold" : ""}>{value.toFixed(2)}%</span>
      </div>
      <div className="h-3 overflow-hidden rounded-full bg-cream">
        <div
          className={"bar-fill h-full " + (highlight ? "bg-gold" : "bg-emerald-deep/15")}
          style={{ ["--target-width" as never]: `${value}%` }}
        />
      </div>
    </div>
  );
}

function Metric({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded bg-cream/60 py-3">
      <div className="font-display text-lg text-emerald-deep">{value}</div>
      <div className="text-[9px] font-bold uppercase tracking-widest text-emerald-mid">
        {label}
      </div>
    </div>
  );
}

function AnimalInfoCard({ info }: { info: (typeof ANIMAL_INFO)[keyof typeof ANIMAL_INFO] }) {
  return (
    <div className="mt-4 rounded-sm bg-emerald-mid p-6 text-cream">
      <h3 className="mb-4 font-display text-2xl">Specimen Details</h3>
      <div className="grid grid-cols-2 gap-x-6 gap-y-4 border-b border-cream/10 pb-4">
        <Field label="Scientific Name" value={info.scientificName} italic />
        <Field label="Weight Range" value={info.weightRange} />
        <Field label="Avg Milk Yield" value={info.milkYield} />
        <Field label="Typical Lifespan" value={info.lifespan} />
      </div>
      <div className="mt-4">
        <span className="mb-2 block text-[10px] font-bold uppercase opacity-60">
          Common breeds
        </span>
        <div className="flex flex-wrap gap-2">
          {info.breeds.map((b) => (
            <span
              key={b}
              className="rounded-sm bg-cream/10 px-2 py-1 text-[11px]"
            >
              {b}
            </span>
          ))}
        </div>
      </div>
      <div className="mt-4">
        <span className="mb-2 block text-[10px] font-bold uppercase opacity-60">
          Facts
        </span>
        <ul className="space-y-1 text-xs leading-relaxed opacity-90">
          {info.facts.map((f) => (
            <li key={f}>· {f}</li>
          ))}
        </ul>
      </div>
    </div>
  );
}

function Field({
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
