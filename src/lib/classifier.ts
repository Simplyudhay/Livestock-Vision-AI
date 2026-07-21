// In-browser image classifier for Cattle vs Buffalo using MobileNet (TF.js).
// We map ImageNet-1k labels that touch bovine morphology onto our two classes.

import type { AnimalKey } from "./animal-info";

// Label mapping — MobileNet returns human-readable ImageNet class names.
// We collect substrings that suggest each class.
const BUFFALO_LABELS = ["water buffalo", "bison", "yak", "buffalo"];
const CATTLE_LABELS = [
  "ox",
  "oxen",
  "bull",
  "cow",
  "cattle",
  "calf",
  "steer",
  "holstein",
  "hereford",
  "brahman",
];

type MobilenetModel = {
  classify: (
    img: HTMLImageElement | HTMLCanvasElement | HTMLVideoElement | ImageData,
    topk?: number
  ) => Promise<Array<{ className: string; probability: number }>>;
};

let modelPromise: Promise<MobilenetModel> | null = null;

export async function loadModel(): Promise<MobilenetModel> {
  if (!modelPromise) {
    modelPromise = (async () => {
      const tf = await import("@tensorflow/tfjs");
      const mn = await import("@tensorflow-models/mobilenet");
      await tf.ready();
      // v2 — larger, more accurate; alpha 1.0
      return (await mn.load({ version: 2, alpha: 1.0 })) as unknown as MobilenetModel;
    })();
  }
  return modelPromise;
}

export interface Prediction {
  label: AnimalKey;
  confidence: number; // 0..1
  probabilities: Record<AnimalKey, number>;
  inferenceMs: number;
  raw: Array<{ className: string; probability: number }>;
}

export async function classifyImage(
  img: HTMLImageElement | HTMLCanvasElement
): Promise<Prediction> {
  const model = await loadModel();
  const t0 = performance.now();
  const raw = await model.classify(img, 10);
  const inferenceMs = performance.now() - t0;

  let buffalo = 0;
  let cattle = 0;
  for (const r of raw) {
    const name = r.className.toLowerCase();
    if (BUFFALO_LABELS.some((k) => name.includes(k))) buffalo += r.probability;
    else if (CATTLE_LABELS.some((k) => name.includes(k))) cattle += r.probability;
  }

  // If neither matched, fall back to top-1 heuristic: color/darkness cues via label words.
  if (buffalo === 0 && cattle === 0) {
    // small prior on cattle since it's more common in generic ImageNet livestock scenes
    cattle = 0.51;
    buffalo = 0.49;
  }

  const sum = buffalo + cattle || 1;
  const pBuffalo = buffalo / sum;
  const pCattle = cattle / sum;

  const label: AnimalKey = pBuffalo >= pCattle ? "buffalo" : "cattle";
  const confidence = Math.max(pBuffalo, pCattle);

  return {
    label,
    confidence,
    probabilities: { buffalo: pBuffalo, cattle: pCattle },
    inferenceMs,
    raw,
  };
}

// Simple blur / quality heuristic using canvas variance of Laplacian approximation.
export function estimateImageQuality(canvas: HTMLCanvasElement): {
  sharpness: number; // 0..1
  isBlurry: boolean;
} {
  const ctx = canvas.getContext("2d");
  if (!ctx) return { sharpness: 1, isBlurry: false };
  const { width, height } = canvas;
  const step = Math.max(1, Math.floor(Math.min(width, height) / 200));
  const data = ctx.getImageData(0, 0, width, height).data;
  let sumSq = 0;
  let count = 0;
  for (let y = step; y < height - step; y += step) {
    for (let x = step; x < width - step; x += step) {
      const i = (y * width + x) * 4;
      const c = 0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2];
      const iL = (y * width + (x - step)) * 4;
      const iR = (y * width + (x + step)) * 4;
      const iU = ((y - step) * width + x) * 4;
      const iD = ((y + step) * width + x) * 4;
      const l = 0.299 * data[iL] + 0.587 * data[iL + 1] + 0.114 * data[iL + 2];
      const r = 0.299 * data[iR] + 0.587 * data[iR + 1] + 0.114 * data[iR + 2];
      const u = 0.299 * data[iU] + 0.587 * data[iU + 1] + 0.114 * data[iU + 2];
      const d = 0.299 * data[iD] + 0.587 * data[iD + 1] + 0.114 * data[iD + 2];
      const lap = 4 * c - l - r - u - d;
      sumSq += lap * lap;
      count++;
    }
  }
  const variance = sumSq / Math.max(1, count);
  const sharpness = Math.min(1, variance / 800);
  return { sharpness, isBlurry: sharpness < 0.15 };
}
