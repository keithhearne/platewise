export interface Recognition { ranked: { id: string; score: number }[]; nonFood: number }

let worker: Worker | null = null;
let readyP: Promise<void> | null = null;
let seq = 0;
const pending = new Map<number, { res: (r: Recognition) => void; rej: (e: Error) => void }>();

function getWorker() {
  if (worker) return worker;
  worker = new Worker(new URL('../workers/recognise.worker.ts', import.meta.url), { type: 'module' });
  worker.onmessage = (e) => {
    const m = e.data;
    if (m.type === 'result') { pending.get(m.id)?.res(m); pending.delete(m.id); }
    if (m.type === 'error' && m.id != null) { pending.get(m.id)?.rej(new Error(m.message)); pending.delete(m.id); }
  };
  return worker;
}

/** Loads the on-device model (about 37 MB the first time, then cached for offline use). */
export function warmUp(): Promise<void> {
  return (readyP ??= new Promise((res, rej) => {
    const w = getWorker();
    const onMsg = (e: MessageEvent) => {
      if (e.data.type === 'ready') { w.removeEventListener('message', onMsg); res(); }
      if (e.data.type === 'error' && e.data.id == null) { w.removeEventListener('message', onMsg); readyP = null; rej(new Error(e.data.message)); }
    };
    w.addEventListener('message', onMsg);
    w.postMessage({ type: 'init', base: new URL(import.meta.env.BASE_URL, location.href).href });
  }));
}

export async function recognise(image: Blob): Promise<Recognition> {
  await warmUp();
  const id = ++seq;
  return new Promise((res, rej) => { pending.set(id, { res, rej }); getWorker().postMessage({ type: 'classify', id, image }); });
}
