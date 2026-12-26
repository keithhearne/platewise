// Copies the ONNX Runtime WebAssembly files into public/ort so the model runs without any CDN.
import { mkdirSync, copyFileSync } from 'node:fs';
const src = new URL('../node_modules/onnxruntime-web/dist/', import.meta.url).pathname;
const dst = new URL('../public/ort/', import.meta.url).pathname;
mkdirSync(dst, { recursive: true });
for (const f of ['ort-wasm-simd-threaded.mjs', 'ort-wasm-simd-threaded.wasm']) copyFileSync(src + f, dst + f);
console.log('ort wasm copied');
