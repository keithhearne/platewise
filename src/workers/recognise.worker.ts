/// <reference lib="webworker" />
// Runs the MobileCLIP image model on this device and compares the photo with
// precomputed text embeddings of ~150 foods (zero-shot recognition). No network calls
// except loading the app's own files.
import { AutoProcessor, CLIPVisionModelWithProjection, RawImage, env } from '@huggingface/transformers';

type Msg = { type: 'init'; base: string } | { type: 'classify'; id: number; image: Blob };

let ready: Promise<void> | null = null;
let processor: Awaited<ReturnType<typeof AutoProcessor.from_pretrained>>;
let model: Awaited<ReturnType<typeof CLIPVisionModelWithProjection.from_pretrained>>;
let embeds: Float32Array; let dim = 0; let ids: string[] = []; let nFood = 0;

function init(base: string) {
  env.allowRemoteModels = false;
  env.allowLocalModels = true;
  env.useBrowserCache = false; // the app's service worker already keeps the model for offline use
  env.localModelPath = `${base}models/`;
  env.backends.onnx.wasm!.wasmPaths = { mjs: `${base}ort/ort-wasm-simd-threaded.mjs`, wasm: `${base}ort/ort-wasm-simd-threaded.wasm` };
  env.backends.onnx.wasm!.numThreads = 1;
  return (async () => {
    const [{ labels, nonFood }, buf] = await Promise.all([
      fetch(`${base}data/labels.json`).then((r) => r.json()),
      fetch(`${base}data/label-embeds.bin`).then((r) => r.arrayBuffer()),
    ]);
    ids = [...labels.map((l: { id: string }) => l.id), ...nonFood.map((_: string, i: number) => `__nonfood${i}`)];
    nFood = labels.length;
    embeds = new Float32Array(buf);
    dim = embeds.length / ids.length;
    processor = await AutoProcessor.from_pretrained('Xenova/mobileclip_s0');
    model = await CLIPVisionModelWithProjection.from_pretrained('Xenova/mobileclip_s0', { dtype: 'fp16', device: 'wasm' });
  })();
}

async function probs(img: RawImage): Promise<Float32Array> {
  const inputs = await processor(img);
  const { image_embeds } = await model(inputs);
  const v = image_embeds.normalize().data as Float32Array;
  const logits = new Float32Array(ids.length);
  let max = -Infinity;
  for (let i = 0; i < ids.length; i++) {
    let s = 0; const o = i * dim;
    for (let j = 0; j < dim; j++) s += embeds[o + j] * v[j];
    logits[i] = 100 * s; if (logits[i] > max) max = logits[i];
  }
  let sum = 0;
  for (let i = 0; i < logits.length; i++) { logits[i] = Math.exp(logits[i] - max); sum += logits[i]; }
  for (let i = 0; i < logits.length; i++) logits[i] /= sum;
  return logits;
}

async function classify(blob: Blob) {
  const img = await RawImage.fromBlob(blob);
  const { width: w, height: h } = img;
  const full = await probs(img);
  // Overlapping crops find the separate foods on a plate (each crop is ~60% of the photo).
  const cw = Math.round(w * 0.6), ch = Math.round(h * 0.6);
  const boxes = [[0, 0], [w - cw, 0], [0, h - ch], [w - cw, h - ch], [Math.round((w - cw) / 2), Math.round((h - ch) / 2)]];
  const crops: Float32Array[] = [];
  for (const [x, y] of boxes) crops.push(await probs(await img.crop([x, y, x + cw - 1, y + ch - 1])));
  const score = new Float32Array(nFood);
  for (let i = 0; i < nFood; i++) {
    let best = 0; for (const c of crops) best = Math.max(best, c[i]);
    score[i] = 0.5 * full[i] + 0.5 * best;
  }
  let nonFood = 0; for (let i = nFood; i < ids.length; i++) nonFood += full[i];
  const ranked = Array.from(score, (s, i) => ({ id: ids[i], score: s })).sort((a, b) => b.score - a.score).slice(0, 12);
  return { ranked, nonFood };
}

self.onmessage = async (e: MessageEvent<Msg>) => {
  const m = e.data;
  try {
    if (m.type === 'init') { ready ??= init(m.base); await ready; self.postMessage({ type: 'ready' }); }
    if (m.type === 'classify') {
      ready ??= Promise.reject(new Error('not initialised')); await ready;
      self.postMessage({ type: 'result', id: m.id, ...(await classify(m.image)) });
    }
  } catch (err) {
    self.postMessage({ type: 'error', id: (m as { id?: number }).id, message: (err as Error).message });
  }
};
