import type { Food, Label, MealItem, Portion } from './types';
import { gramsFor } from './portion';
import { scale } from './nutrition';

const BASE = import.meta.env.BASE_URL;
let foodsP: Promise<Food[]> | null = null;
let labelsP: Promise<{ labels: Label[]; nonFood: string[] }> | null = null;

export const loadFoods = (): Promise<Food[]> => (foodsP ??= fetch(`${BASE}data/foods.json`).then((r) => r.json() as Promise<Food[]>));
export const loadLabels = (): Promise<{ labels: Label[]; nonFood: string[] }> =>
  (labelsP ??= fetch(`${BASE}data/labels.json`).then((r) => r.json() as Promise<{ labels: Label[]; nonFood: string[] }>));

export async function foodByCode(code: string) { return (await loadFoods()).find((f) => f.code === code); }

/** Simple ranked search: every word must match; earlier/shorter names first. */
export async function searchFoods(q: string, limit = 25): Promise<Food[]> {
  const words = q.toLowerCase().split(/\s+/).filter(Boolean);
  if (!words.length) return [];
  const foods = await loadFoods();
  return foods
    .filter((f) => { const n = f.name.toLowerCase(); return words.every((w) => n.includes(w)); })
    .map((f) => ({ f, score: f.name.toLowerCase().indexOf(words[0]) * 2 + f.name.length / 20 }))
    .sort((a, b) => a.score - b.score)
    .slice(0, limit)
    .map((x) => x.f);
}

/** Density guess for foods picked by search, from their CoFID group (first letter). */
export function guessLabel(f: Food): Pick<Label, 'density' | 'mode' | 'g'> {
  const g = f.group[0];
  const density = ({ A: 0.7, B: 1.0, C: 0.9, D: 0.5, F: 0.6, G: 0.6, J: 1.0, M: 0.95, O: 0.9, P: 1.0, Q: 1.0, S: 0.6, W: 1.0 } as Record<string, number>)[g] ?? 0.8;
  return { mode: 'plate', density };
}

export function makeItem(f: Food, portion: Portion, plateCm: number, label?: Label): MealItem {
  const grams = Math.max(1, Math.round(gramsFor(portion, label ?? guessLabel(f), plateCm, f.sg)));
  return { code: f.code, name: label?.name ?? f.name, labelId: label?.id, portion, grams, n: scale(f.n, grams) };
}
