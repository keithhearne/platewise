// Downloads the MobileCLIP-S0 image encoder (Apple, via Xenova on Hugging Face) into public/models
// so the app recognises food fully on-device with no calls to any server.
import { mkdirSync, writeFileSync, existsSync } from 'node:fs';
const base = 'https://huggingface.co/Xenova/mobileclip_s0/resolve/main/';
const dir = new URL('../public/models/Xenova/mobileclip_s0/', import.meta.url).pathname;
mkdirSync(dir + 'onnx', { recursive: true });
for (const f of ['config.json', 'preprocessor_config.json', 'LICENSE', 'onnx/vision_model_fp16.onnx']) {
  if (existsSync(dir + f)) { console.log('have', f); continue; }
  const r = await fetch(base + f);
  if (!r.ok) throw new Error(f + ' ' + r.status);
  writeFileSync(dir + f, Buffer.from(await r.arrayBuffer()));
  console.log('got', f);
}
