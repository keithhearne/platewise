import type { Activity, Meal, NutrientKey, Nutrients, Profile } from './types';

export const NUTRIENT_INFO: Record<NutrientKey, { label: string; unit: string }> = {
  kcal: { label: 'Energy', unit: 'kcal' }, protein: { label: 'Protein', unit: 'g' }, fat: { label: 'Fat', unit: 'g' },
  carbs: { label: 'Carbs', unit: 'g' }, sugars: { label: 'Sugars', unit: 'g' }, fibre: { label: 'Fibre', unit: 'g' },
  satfat: { label: 'Saturated fat', unit: 'g' }, omega3: { label: 'Omega-3', unit: 'g' }, salt: { label: 'Salt', unit: 'g' },
  potassium: { label: 'Potassium', unit: 'mg' }, calcium: { label: 'Calcium', unit: 'mg' }, magnesium: { label: 'Magnesium', unit: 'mg' },
  iron: { label: 'Iron', unit: 'mg' }, zinc: { label: 'Zinc', unit: 'mg' }, iodine: { label: 'Iodine', unit: 'µg' },
  selenium: { label: 'Selenium', unit: 'µg' }, vitA: { label: 'Vitamin A', unit: 'µg' }, vitD: { label: 'Vitamin D', unit: 'µg' },
  vitE: { label: 'Vitamin E', unit: 'mg' }, thiamin: { label: 'Thiamin (B1)', unit: 'mg' }, riboflavin: { label: 'Riboflavin (B2)', unit: 'mg' },
  niacin: { label: 'Niacin (B3)', unit: 'mg' }, vitB6: { label: 'Vitamin B6', unit: 'mg' }, vitB12: { label: 'Vitamin B12', unit: 'µg' },
  folate: { label: 'Folate', unit: 'µg' }, vitC: { label: 'Vitamin C', unit: 'mg' },
};

/** Nutrients shown on the radar chart and checked for gaps. */
export const RADAR_KEYS: NutrientKey[] = ['protein', 'fibre', 'vitD', 'iron', 'calcium', 'magnesium', 'vitC', 'vitB12', 'folate'];
/** Nutrients where the target is a maximum, not a minimum. */
export const LIMIT_KEYS: NutrientKey[] = ['salt', 'sugars', 'satfat'];

const ACTIVITY: Record<Activity, number> = { sedentary: 1.2, light: 1.375, moderate: 1.55, active: 1.725, very: 1.9 };
export const ACTIVITY_LABEL: Record<Activity, string> = {
  sedentary: 'Mostly sitting', light: 'Light (1–3 workouts/wk)', moderate: 'Moderate (3–5/wk)', active: 'Active (6–7/wk)', very: 'Very active / physical job',
};

/** Mifflin-St Jeor resting energy, kcal/day. */
export function bmr(p: Profile) {
  return 10 * p.weightKg + 6.25 * p.heightCm - 5 * p.age + (p.sex === 'male' ? 5 : -161);
}
export function tdee(p: Profile) { return bmr(p) * ACTIVITY[p.activity]; }

/** Daily calorie target: maintenance ± goal (7,700 kcal ≈ 1 kg), never below a safe floor. */
export function kcalTarget(p: Profile) {
  const delta = (p.rateKgPerWeek * 7700) / 7;
  const raw = p.goal === 'lose' ? tdee(p) - delta : p.goal === 'gain' ? tdee(p) + delta : tdee(p);
  const floor = p.sex === 'male' ? 1500 : 1200;
  return Math.round(Math.max(floor, raw) / 10) * 10;
}

/**
 * Daily targets for adults, from EFSA Dietary Reference Values (PRI where set, else AI).
 * Limits use the EU Reference Intakes on food labels (Reg. 1169/2011).
 */
export function targets(p: Profile): Record<NutrientKey, number> {
  const kcal = kcalTarget(p);
  const mj = (kcal * 4.184) / 1000;
  const m = p.sex === 'male';
  const proteinPerKg = p.goal === 'maintain' ? 1.0 : 1.6;
  const protein = Math.round(Math.max(0.83 * p.weightKg, proteinPerKg * p.weightKg));
  const fat = Math.round((kcal * 0.3) / 9);
  const carbs = Math.round(Math.max(0, kcal - protein * 4 - fat * 9) / 4);
  return {
    kcal, protein, fat, carbs,
    fibre: 25, omega3: +((kcal * 0.005) / 9 + 0.25).toFixed(1),
    sugars: 90, satfat: 20, salt: 6,
    potassium: 3500, calcium: p.age < 25 ? 1000 : 950, magnesium: m ? 350 : 300,
    iron: m || p.age >= 50 ? 11 : 16, zinc: m ? 11.7 : 9.3, iodine: 150, selenium: 70,
    vitA: m ? 750 : 650, vitD: 15, vitE: m ? 13 : 11,
    thiamin: +(0.1 * mj).toFixed(2), riboflavin: 1.6, niacin: +(1.6 * mj).toFixed(1),
    vitB6: m ? 1.7 : 1.6, vitB12: 4, folate: 330, vitC: m ? 110 : 95,
  };
}

export function scale(n: Nutrients, grams: number): Nutrients {
  const out: Nutrients = {};
  for (const k in n) out[k as NutrientKey] = ((n[k as NutrientKey] ?? 0) * grams) / 100;
  return out;
}
export function add(...list: Nutrients[]): Nutrients {
  const out: Nutrients = {};
  for (const n of list) for (const k in n) out[k as NutrientKey] = (out[k as NutrientKey] ?? 0) + (n[k as NutrientKey] ?? 0);
  return out;
}
export const mealTotals = (m: Meal) => add(...m.items.map((i) => i.n));
export const dayTotals = (meals: Meal[]) => add(...meals.map(mealTotals));

export function fmt(v: number | undefined, unit = '') {
  if (v == null) return '–';
  if (Math.abs(v) < 0.005) return unit ? `0 ${unit}` : '0';
  const s = v >= 100 ? Math.round(v).toLocaleString() : v >= 10 ? v.toFixed(0) : v >= 1 ? v.toFixed(1) : v.toFixed(2);
  return unit ? `${s} ${unit}` : s;
}
