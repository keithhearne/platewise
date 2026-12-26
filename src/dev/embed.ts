// Dev-only tool: computes MobileCLIP text embeddings for every food label once,
// and saves them to public/data/label-embeds.bin (Float32, normalised, label order, then non-food).
import { AutoTokenizer, CLIPTextModelWithProjection, env } from '@huggingface/transformers';

const status = document.getElementById('status')!;
const say = (s: string) => { status.textContent = s; console.log(s); };

env.backends.onnx.wasm!.wasmPaths = { mjs: '/ort/ort-wasm-simd-threaded.mjs', wasm: '/ort/ort-wasm-simd-threaded.wasm' };
env.backends.onnx.wasm!.numThreads = 1;

const TEMPLATES = [
  (p: string) => `a photo of ${p}, a type of food.`,
  (p: string) => `${p} served on a plate`,
  (p: string) => `a close-up photo of ${p}`,
];

async function run() {
  const { labels, nonFood } = await (await fetch('/data/labels.json')).json();
  say('Loading text model (about 43 MB, once)…');
  const id = 'Xenova/mobileclip_s0';
  const tokenizer = await AutoTokenizer.from_pretrained(id);
  const model = await CLIPTextModelWithProjection.from_pretrained(id, { dtype: 'q8', device: 'wasm' });
  const prompts: string[][] = [
    ...labels.map((l: { prompt: string }) => TEMPLATES.map((t) => t(l.prompt))),
    ...nonFood.map((p: string) => [`a photo of ${p}`, `${p}`, `a picture of ${p}`]),
  ];
  let dim = 0;
  const vecs: Float32Array[] = [];
  for (let i = 0; i < prompts.length; i++) {
    const inputs = tokenizer(prompts[i], { padding: 'max_length', truncation: true });
    const { text_embeds } = await model(inputs);
    const rows = text_embeds.normalize().tolist() as number[][];
    dim = rows[0].length;
    const avg = new Float32Array(dim);
    for (const r of rows) r.forEach((v, j) => (avg[j] += v / rows.length));
    const norm = Math.hypot(...avg);
    vecs.push(avg.map((v) => v / norm));
    if (i % 10 === 0) say(`Embedding ${i + 1} / ${prompts.length}`);
  }
  const all = new Float32Array(vecs.length * dim);
  vecs.forEach((v, i) => all.set(v, i * dim));
  const r = await fetch('/__save-label-embeds', { method: 'POST', body: all.buffer });
  say(`Done: ${vecs.length} labels × ${dim} dims — ${await r.text()}`);
  (window as unknown as { __embedDone: string }).__embedDone = `${vecs.length}x${dim}`;
}
run().catch((e) => { say('Error: ' + e.message); console.error(e); });
