// Dev-only checks for the recognition pipeline.
import { AutoProcessor, AutoTokenizer, CLIPTextModelWithProjection, CLIPVisionModelWithProjection, RawImage, env } from '@huggingface/transformers';
env.backends.onnx.wasm!.wasmPaths = { mjs: '/ort/ort-wasm-simd-threaded.mjs', wasm: '/ort/ort-wasm-simd-threaded.wasm' };
env.backends.onnx.wasm!.numThreads = 1;
const id = 'Xenova/mobileclip_s0';

export async function compare(url: string, texts: string[], visionDtype: string, textDtype: string) {
  const tok = await AutoTokenizer.from_pretrained(id);
  const tm = await CLIPTextModelWithProjection.from_pretrained(id, { dtype: textDtype as 'q8', device: 'wasm' });
  const proc = await AutoProcessor.from_pretrained(id);
  const vm = await CLIPVisionModelWithProjection.from_pretrained(id, { dtype: visionDtype as 'q8', device: 'wasm' });
  const { text_embeds } = await tm(tok(texts, { padding: 'max_length', truncation: true }));
  const T = text_embeds.normalize().tolist() as number[][];
  const img = await RawImage.read(url);
  const inputs = await proc(img);
  const { image_embeds } = await vm(inputs);
  const v = (image_embeds.normalize().tolist() as number[][])[0];
  const sims = T.map((t) => t.reduce((s, x, i) => s + x * v[i], 0));
  const ex = sims.map((s) => Math.exp(100 * s)); const z = ex.reduce((a, b) => a + b);
  return { dims: [T[0].length, v.length], pixel: inputs.pixel_values.dims, probs: texts.map((t, i) => `${t}:${(ex[i] / z).toFixed(3)}`) };
}

/** Ranks a photo against the app's real label embeddings with a chosen vision precision. */
const vms: Record<string, Awaited<ReturnType<typeof CLIPVisionModelWithProjection.from_pretrained>>> = {};
export async function rankAll(blob: Blob, dtype: string) {
  const [{ labels }, buf] = await Promise.all([fetch('/data/labels.json').then((r) => r.json()), fetch('/data/label-embeds.bin').then((r) => r.arrayBuffer())]);
  const E = new Float32Array(buf); const dim = 512;
  const proc = await AutoProcessor.from_pretrained(id);
  vms[dtype] ??= await CLIPVisionModelWithProjection.from_pretrained(id, { dtype: dtype as 'fp16', device: 'wasm' });
  const { image_embeds } = await vms[dtype](await proc(await RawImage.fromBlob(blob)));
  const v = image_embeds.normalize().data as Float32Array;
  return labels.map((l: { id: string }, i: number) => { let s = 0; for (let j = 0; j < dim; j++) s += E[i * dim + j] * v[j]; return { id: l.id, s }; })
    .sort((a: { s: number }, b: { s: number }) => b.s - a.s).slice(0, 3).map((x: { id: string }) => x.id);
}
