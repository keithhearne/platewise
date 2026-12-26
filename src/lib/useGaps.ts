import { useLiveQuery } from 'dexie-react-hooks';
import { db } from './db';
import { add, dayTotals, RADAR_KEYS } from './nutrition';
import { lastNDays, today } from './dates';
import type { NutrientKey, Nutrients } from './types';

/** 7-day nutrient averages (finished days; today only if nothing else) and the nutrients under 70% of target. */
export function useGaps(t?: Record<NutrientKey, number>, days = 7) {
  const range = lastNDays(days);
  const meals = useLiveQuery(() => db.meals.where('date').between(range[0], range[range.length - 1], true, true).toArray(), [range[0]]);
  if (!meals || !t) return undefined;
  const loggedDays = [...new Set(meals.map((m) => m.date))];
  const finished = loggedDays.filter((d) => d !== today());
  const use = finished.length ? finished : loggedDays;
  const sum = add(...use.map((d) => dayTotals(meals.filter((m) => m.date === d))));
  const avg: Nutrients = {};
  for (const k in sum) avg[k as NutrientKey] = (sum[k as NutrientKey] ?? 0) / Math.max(1, use.length);
  const pct = (k: NutrientKey) => ((avg[k] ?? 0) / t[k]) * 100;
  const gaps = RADAR_KEYS.filter((k) => pct(k) < 70).sort((a, b) => pct(a) - pct(b));
  return { avg, pct, gaps, days: use.length, todayOnly: !finished.length && loggedDays.length > 0 };
}
