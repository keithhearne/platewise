// Resolves each recognisable food to its CoFID entry and writes public/data/labels.json.
// Embeddings for these labels are made once in the browser at /embed.html (dev server only).
import { readFileSync, writeFileSync } from 'node:fs';
import { LABELS } from './labels-source.mjs';
const foods = JSON.parse(readFileSync(new URL('../public/data/foods.json', import.meta.url)));
const lc = (s) => s.toLowerCase();
const out = [];
for (const [id, name, prompt, match, mode, opts] of LABELS) {
  const hit = foods.find((f) => lc(f.name).startsWith(lc(match)));
  if (!hit) throw new Error(`No CoFID match for ${id}: ${match}`);
  out.push({ id, name, prompt, code: hit.code, mode, ...opts });
}
// Things that are not food, so the app can tell you when it can't see a meal.
const NON_FOOD = ['a person', 'an empty plate', 'a table', 'a room', 'a screen', 'a document', 'a pet', 'a car', 'a landscape'];
writeFileSync(new URL('../public/data/labels.json', import.meta.url), JSON.stringify({ labels: out, nonFood: NON_FOOD }));
console.log('labels:', out.length, '+', NON_FOOD.length, 'non-food');
