import { add, scale } from './nutrition';
import type { Food, NutrientKey, Nutrients, Slot } from './types';

/**
 * Budget meal planner.
 * Prices: ONS "Shopping prices comparison tool" average UK prices, November 2026 (Open Government Licence v3.0),
 * https://www.ons.gov.uk/economy/inflationandpriceindices/articles/shoppingpricescomparisontool/latest
 * Where ONS gives a price per kg, we show a typical pack size priced at that rate.
 */
export const PRICE_MONTH = 'November 2026';
export const PRICE_SOURCE = 'https://www.ons.gov.uk/economy/inflationandpriceindices/articles/shoppingpricescomparisontool/latest';

export type Aisle = 'Fruit & veg' | 'Fridge' | 'Freezer' | 'Cupboard' | 'Bakery';
export interface Grocery {
  id: string; name: string; aisle: Aisle;
  pack: number; unit: 'g' | 'ml' | 'each'; price: number;
  packLabel: string; loose?: boolean; // loose: sold by weight, buy just what you need (rounded up to 500 g)
}

const perKg = (kg: number, packG: number) => Math.round(kg * packG) / 1000;

export const GROCERIES: Grocery[] = [
  { id: 'oats', name: 'Porridge oats', aisle: 'Cupboard', pack: 750, unit: 'g', price: 2.31, packLabel: '750 g' },
  { id: 'milk', name: 'Semi-skimmed milk', aisle: 'Fridge', pack: 1136, unit: 'ml', price: 1.16, packLabel: '2 pints' },
  { id: 'bananas', name: 'Bananas', aisle: 'Fruit & veg', pack: 1000, unit: 'g', price: 1.12, packLabel: 'per kg', loose: true },
  { id: 'oranges', name: 'Oranges', aisle: 'Fruit & veg', pack: 1, unit: 'each', price: 0.52, packLabel: 'each' },
  { id: 'apples', name: 'Apples', aisle: 'Fruit & veg', pack: 1000, unit: 'g', price: 2.23, packLabel: 'per kg', loose: true },
  { id: 'eggs', name: 'Free-range eggs', aisle: 'Fridge', pack: 12, unit: 'each', price: 3.99, packLabel: '12 pack' },
  { id: 'bread', name: 'Wholemeal bread', aisle: 'Bakery', pack: 800, unit: 'g', price: 1.27, packLabel: '800 g loaf' },
  { id: 'beans_baked', name: 'Baked beans', aisle: 'Cupboard', pack: 425, unit: 'g', price: 0.88, packLabel: '415–425 g tin' },
  { id: 'chickpeas', name: 'Chickpeas, tinned', aisle: 'Cupboard', pack: 400, unit: 'g', price: 0.67, packLabel: '400 g tin' },
  { id: 'kidney', name: 'Red kidney beans, tinned', aisle: 'Cupboard', pack: 400, unit: 'g', price: 0.67, packLabel: '400 g tin' },
  { id: 'lentils', name: 'Lentils, tinned', aisle: 'Cupboard', pack: 400, unit: 'g', price: 0.67, packLabel: '400 g tin' },
  { id: 'tomatoes', name: 'Chopped tomatoes', aisle: 'Cupboard', pack: 400, unit: 'g', price: 0.65, packLabel: '400 g tin' },
  { id: 'pasta', name: 'Dried pasta', aisle: 'Cupboard', pack: 500, unit: 'g', price: 1.01, packLabel: '500 g' },
  { id: 'rice', name: 'Rice', aisle: 'Cupboard', pack: 750, unit: 'g', price: 1.87, packLabel: '750 g' },
  { id: 'tuna', name: 'Tuna in brine', aisle: 'Cupboard', pack: 150, unit: 'g', price: 1.09, packLabel: '145 g tin' },
  { id: 'sweetcorn', name: 'Sweetcorn, tinned', aisle: 'Cupboard', pack: 250, unit: 'g', price: 0.93, packLabel: '198–326 g tin' },
  { id: 'pb', name: 'Peanut butter', aisle: 'Cupboard', pack: 300, unit: 'g', price: 2.0, packLabel: '300 g jar' },
  { id: 'oil', name: 'Rapeseed oil', aisle: 'Cupboard', pack: 200, unit: 'ml', price: 1.74, packLabel: 'small bottle' },
  { id: 'potatoes', name: 'Potatoes', aisle: 'Fruit & veg', pack: 1000, unit: 'g', price: 0.98, packLabel: 'per kg', loose: true },
  { id: 'carrots', name: 'Carrots', aisle: 'Fruit & veg', pack: 1000, unit: 'g', price: 0.95, packLabel: 'per kg', loose: true },
  { id: 'onions', name: 'Onions', aisle: 'Fruit & veg', pack: 1000, unit: 'g', price: 1.14, packLabel: 'per kg', loose: true },
  { id: 'cabbage', name: 'Cabbage', aisle: 'Fruit & veg', pack: 900, unit: 'g', price: 1.01, packLabel: 'each' },
  { id: 'peas', name: 'Frozen peas', aisle: 'Freezer', pack: 900, unit: 'g', price: 2.04, packLabel: '900 g' },
  { id: 'mixedveg', name: 'Frozen mixed veg', aisle: 'Freezer', pack: 750, unit: 'g', price: 1.65, packLabel: '750 g' },
  { id: 'cheese', name: 'Cheddar', aisle: 'Fridge', pack: 400, unit: 'g', price: perKg(8.59, 400), packLabel: '400 g' },
  { id: 'chicken', name: 'Chicken breast fillets', aisle: 'Fridge', pack: 600, unit: 'g', price: perKg(9.15, 600), packLabel: '600 g' },
  { id: 'mince', name: 'Beef mince', aisle: 'Fridge', pack: 500, unit: 'g', price: perKg(10.99, 500), packLabel: '500 g' },
  { id: 'sausages', name: 'Pork sausages', aisle: 'Fridge', pack: 454, unit: 'g', price: perKg(6.79, 454), packLabel: '8 pack' },
  { id: 'liver', name: 'Liver', aisle: 'Fridge', pack: 400, unit: 'g', price: perKg(6.4, 400), packLabel: '400 g' },
];
export const GROCERY = new Map(GROCERIES.map((g) => [g.id, g]));
/** Cupboard basics many people already have; ticking "I have these" leaves them off the shop. */
export const BASICS = ['oil', 'oats', 'rice', 'pasta'];

/** One ingredient: what you buy (grocery + amount) and what you eat (CoFID food + cooked grams). */
export interface Ing { g: string; buy: number; code: string; eat: number }
export interface BudgetMeal {
  id: string; name: string; slot: Slot; veg?: boolean; ings: Ing[]; steps: string[];
  batch?: boolean; caution?: string;
}

/** Our own simple recipes, one serving each. */
export const BUDGET_MEALS: BudgetMeal[] = [
  // Breakfast
  { id: 'b-porridge', name: 'Porridge with banana', slot: 'breakfast', veg: true,
    ings: [{ g: 'oats', buy: 50, code: '11-788', eat: 50 }, { g: 'milk', buy: 250, code: '12-313', eat: 250 }, { g: 'bananas', buy: 120, code: '14-318', eat: 100 }],
    steps: ['Simmer the oats in the milk for 4–5 minutes, stirring.', 'Slice the banana on top.'] },
  { id: 'b-beans', name: 'Beans on wholemeal toast', slot: 'breakfast', veg: true,
    ings: [{ g: 'bread', buy: 80, code: '11-981', eat: 80 }, { g: 'beans_baked', buy: 210, code: '13-532', eat: 210 }],
    steps: ['Warm half a tin of beans.', 'Toast 2 slices of bread and pour the beans over.'] },
  { id: 'b-eggs', name: 'Boiled eggs & soldiers', slot: 'breakfast', veg: true,
    ings: [{ g: 'eggs', buy: 2, code: '12-937', eat: 100 }, { g: 'bread', buy: 80, code: '11-981', eat: 80 }],
    steps: ['Boil 2 eggs for 6–7 minutes.', 'Serve with 2 slices of toast cut into strips.'] },
  { id: 'b-pb', name: 'Peanut butter toast & banana', slot: 'breakfast', veg: true,
    ings: [{ g: 'bread', buy: 80, code: '11-981', eat: 80 }, { g: 'pb', buy: 25, code: '14-892', eat: 25 }, { g: 'bananas', buy: 120, code: '14-318', eat: 100 }],
    steps: ['Toast 2 slices and spread with peanut butter.', 'Slice the banana on top or eat it on the side.'] },

  // Lunch
  { id: 'l-lentil-soup', name: 'Lentil, carrot & tomato soup with bread', slot: 'lunch', veg: true, batch: true,
    ings: [{ g: 'lentils', buy: 200, code: '13-658', eat: 130 }, { g: 'carrots', buy: 100, code: '13-497', eat: 90 }, { g: 'onions', buy: 60, code: '13-591', eat: 50 },
      { g: 'tomatoes', buy: 200, code: '13-530', eat: 200 }, { g: 'bread', buy: 40, code: '11-981', eat: 40 }],
    steps: ['Soften the chopped onion and carrot in a little oil for 5 minutes.', 'Add the drained lentils, chopped tomatoes and a mug of water. Simmer for 20 minutes.', 'Blend or mash, season, and serve with bread. Makes great leftovers.'] },
  { id: 'l-jacket-tuna', name: 'Tuna & sweetcorn jacket potato', slot: 'lunch',
    ings: [{ g: 'potatoes', buy: 250, code: '13-491', eat: 220 }, { g: 'tuna', buy: 75, code: '16-416', eat: 60 }, { g: 'sweetcorn', buy: 80, code: '13-529', eat: 60 }],
    steps: ['Microwave a pricked potato for 8–10 minutes (or bake for an hour).', 'Mix half a tin of tuna with the sweetcorn and pile on top.'] },
  { id: 'l-jacket-beans', name: 'Cheesy beans jacket potato', slot: 'lunch', veg: true,
    ings: [{ g: 'potatoes', buy: 250, code: '13-491', eat: 220 }, { g: 'beans_baked', buy: 210, code: '13-532', eat: 210 }, { g: 'cheese', buy: 25, code: '12-346', eat: 25 }],
    steps: ['Microwave a pricked potato for 8–10 minutes.', 'Top with warm beans and grated cheese.'] },
  { id: 'l-fried-rice', name: 'Egg fried rice with peas', slot: 'lunch', veg: true,
    ings: [{ g: 'rice', buy: 75, code: '11-858', eat: 190 }, { g: 'eggs', buy: 1, code: '12-937', eat: 50 }, { g: 'peas', buy: 80, code: '13-536', eat: 80 },
      { g: 'oil', buy: 5, code: '17-041', eat: 5 }],
    steps: ['Cook the rice (or use leftover cold rice).', 'Fry the peas in the oil for 2 minutes, add the rice, then push aside and scramble the egg.', 'Mix together and season.'] },
  { id: 'l-egg-sandwich', name: 'Egg sandwich & an apple', slot: 'lunch', veg: true,
    ings: [{ g: 'eggs', buy: 2, code: '12-937', eat: 100 }, { g: 'bread', buy: 80, code: '11-981', eat: 80 }, { g: 'apples', buy: 150, code: '14-319', eat: 140 }],
    steps: ['Boil 2 eggs for 9 minutes, cool and mash with a little black pepper.', 'Make a sandwich and have an apple on the side.'] },

  // Dinner
  { id: 'd-bolognese', name: 'Beef & lentil spaghetti bolognese', slot: 'dinner', batch: true,
    ings: [{ g: 'pasta', buy: 85, code: '11-1129', eat: 190 }, { g: 'mince', buy: 65, code: '18-470', eat: 55 }, { g: 'lentils', buy: 100, code: '13-658', eat: 65 },
      { g: 'tomatoes', buy: 200, code: '13-530', eat: 200 }, { g: 'onions', buy: 60, code: '13-591', eat: 50 }, { g: 'carrots', buy: 60, code: '13-497', eat: 55 }],
    steps: ['Brown the mince with the chopped onion and grated carrot.', 'Add the lentils and chopped tomatoes and simmer for 20 minutes.', 'Serve on pasta. Half mince, half lentils keeps it cheap and adds fibre.'] },
  { id: 'd-chilli', name: 'Chilli con carne with rice', slot: 'dinner', batch: true,
    ings: [{ g: 'rice', buy: 75, code: '11-858', eat: 190 }, { g: 'mince', buy: 65, code: '18-470', eat: 55 }, { g: 'kidney', buy: 120, code: '13-660', eat: 90 },
      { g: 'tomatoes', buy: 200, code: '13-530', eat: 200 }, { g: 'onions', buy: 60, code: '13-591', eat: 50 }],
    steps: ['Brown the mince with the chopped onion, plus chilli powder or paprika if you have it.', 'Add the drained beans and tomatoes, simmer for 25 minutes.', 'Serve with rice. Freezes well.'] },
  { id: 'd-chickpea-curry', name: 'Chickpea & tomato curry with rice', slot: 'dinner', veg: true, batch: true,
    ings: [{ g: 'rice', buy: 75, code: '11-858', eat: 190 }, { g: 'chickpeas', buy: 200, code: '13-670', eat: 120 }, { g: 'tomatoes', buy: 200, code: '13-530', eat: 200 },
      { g: 'onions', buy: 60, code: '13-591', eat: 50 }, { g: 'mixedveg', buy: 80, code: '13-543', eat: 80 }],
    steps: ['Soften the onion in a little oil, add curry powder if you have it.', 'Add the chickpeas, tomatoes and frozen veg and simmer for 15 minutes.', 'Serve with rice.'] },
  { id: 'd-sausage-mash', name: 'Sausages, mash, peas & cabbage', slot: 'dinner',
    ings: [{ g: 'sausages', buy: 114, code: '19-509', eat: 85 }, { g: 'potatoes', buy: 250, code: '13-490', eat: 230 }, { g: 'peas', buy: 70, code: '13-536', eat: 70 },
      { g: 'cabbage', buy: 80, code: '13-584', eat: 75 }, { g: 'milk', buy: 30, code: '12-313', eat: 30 }],
    steps: ['Grill 2 sausages for 15–20 minutes, turning.', 'Boil the potatoes and mash with a splash of milk.', 'Boil the peas and shredded cabbage for 4 minutes.'] },
  { id: 'd-chicken-tray', name: 'Chicken, potato & carrot traybake', slot: 'dinner',
    ings: [{ g: 'chicken', buy: 130, code: '18-323', eat: 100 }, { g: 'potatoes', buy: 220, code: '13-491', eat: 190 }, { g: 'carrots', buy: 100, code: '13-497', eat: 90 },
      { g: 'onions', buy: 60, code: '13-591', eat: 50 }, { g: 'oil', buy: 5, code: '17-041', eat: 5 }],
    steps: ['Chop the potatoes, carrots and onion, toss in the oil on a tray.', 'Roast at 200°C for 20 minutes, add the chicken and roast 25 minutes more until cooked through.'] },
  { id: 'd-tuna-pasta', name: 'Tuna, tomato & sweetcorn pasta bake', slot: 'dinner',
    ings: [{ g: 'pasta', buy: 85, code: '11-1129', eat: 190 }, { g: 'tuna', buy: 75, code: '16-416', eat: 60 }, { g: 'sweetcorn', buy: 80, code: '13-529', eat: 60 },
      { g: 'tomatoes', buy: 200, code: '13-530', eat: 200 }, { g: 'cheese', buy: 20, code: '12-346', eat: 20 }],
    steps: ['Cook the pasta.', 'Mix with the tuna, sweetcorn and tomatoes, top with grated cheese.', 'Grill or bake until bubbling.'] },
  { id: 'd-liver', name: 'Liver & onions with mash & cabbage', slot: 'dinner',
    caution: 'Liver is very high in vitamin A: the NHS advises avoiding it in pregnancy and eating it no more than once a week.',
    ings: [{ g: 'liver', buy: 100, code: '18-494', eat: 80 }, { g: 'onions', buy: 80, code: '13-591', eat: 70 }, { g: 'potatoes', buy: 250, code: '13-490', eat: 230 },
      { g: 'cabbage', buy: 80, code: '13-584', eat: 75 }],
    steps: ['Fry the sliced onions slowly until soft and golden.', 'Fry the liver for 2 minutes each side so it is just cooked.', 'Serve with mash and cabbage. One of the cheapest ways to get iron and B12.'] },
  { id: 'd-veg-stew', name: 'Bean & veg stew with bread', slot: 'dinner', veg: true, batch: true,
    ings: [{ g: 'kidney', buy: 200, code: '13-660', eat: 150 }, { g: 'tomatoes', buy: 200, code: '13-530', eat: 200 }, { g: 'carrots', buy: 80, code: '13-497', eat: 70 },
      { g: 'potatoes', buy: 150, code: '13-490', eat: 140 }, { g: 'onions', buy: 60, code: '13-591', eat: 50 }, { g: 'bread', buy: 40, code: '11-981', eat: 40 }],
    steps: ['Soften the onion, add diced potato and carrot.', 'Add the beans, tomatoes and a mug of water and simmer for 25 minutes.', 'Serve with bread.'] },

  { id: 'd-veg-chilli', name: 'Bean & lentil chilli with rice', slot: 'dinner', veg: true, batch: true,
    ings: [{ g: 'rice', buy: 75, code: '11-858', eat: 190 }, { g: 'kidney', buy: 120, code: '13-660', eat: 90 }, { g: 'lentils', buy: 120, code: '13-658', eat: 80 },
      { g: 'tomatoes', buy: 200, code: '13-530', eat: 200 }, { g: 'onions', buy: 60, code: '13-591', eat: 50 }],
    steps: ['Soften the onion with chilli powder or paprika if you have it.', 'Add the drained beans, lentils and tomatoes and simmer for 20 minutes.', 'Serve with rice. Freezes well.'] },
  { id: 'd-veg-pasta', name: 'Cheesy veg & tomato pasta bake', slot: 'dinner', veg: true,
    ings: [{ g: 'pasta', buy: 85, code: '11-1129', eat: 190 }, { g: 'mixedveg', buy: 100, code: '13-543', eat: 100 }, { g: 'tomatoes', buy: 200, code: '13-530', eat: 200 },
      { g: 'cheese', buy: 30, code: '12-346', eat: 30 }],
    steps: ['Cook the pasta, adding the frozen veg for the last 3 minutes.', 'Drain, stir in the tomatoes and top with grated cheese.', 'Grill until golden.'] },
  { id: 'd-omelette', name: 'Potato & pea omelette with beans', slot: 'dinner', veg: true,
    ings: [{ g: 'eggs', buy: 3, code: '12-937', eat: 150 }, { g: 'potatoes', buy: 150, code: '13-490', eat: 140 }, { g: 'peas', buy: 60, code: '13-536', eat: 60 },
      { g: 'onions', buy: 40, code: '13-591', eat: 35 }, { g: 'beans_baked', buy: 140, code: '13-532', eat: 140 }],
    steps: ['Boil the diced potato for 8 minutes and drain.', 'Fry with the onion and peas, pour over the beaten eggs and cook gently, finishing under the grill.', 'Serve with beans.'] },

  // Snacks
  { id: 's-apple', name: 'An apple', slot: 'snack', veg: true, ings: [{ g: 'apples', buy: 150, code: '14-319', eat: 140 }], steps: ['Wash and eat.'] },
  { id: 's-banana', name: 'A banana', slot: 'snack', veg: true, ings: [{ g: 'bananas', buy: 120, code: '14-318', eat: 100 }], steps: ['Peel and eat.'] },
  { id: 's-orange', name: 'An orange', slot: 'snack', veg: true, ings: [{ g: 'oranges', buy: 1, code: '14-327', eat: 130 }], steps: ['Peel and eat: one orange gives most of a day’s vitamin C.'] },
  { id: 's-milk', name: 'A glass of milk', slot: 'snack', veg: true, ings: [{ g: 'milk', buy: 200, code: '12-313', eat: 200 }], steps: ['Pour a glass: about a quarter of your daily calcium.'] },
  { id: 's-carrot', name: 'Carrot sticks & peanut butter', slot: 'snack', veg: true,
    ings: [{ g: 'carrots', buy: 100, code: '13-496', eat: 90 }, { g: 'pb', buy: 15, code: '14-892', eat: 15 }], steps: ['Cut a carrot into sticks and dip in peanut butter.'] },
];

/** Cost of what you actually use in one serving (fair share of each pack). */
export function servingCost(m: BudgetMeal, size = 1, have: string[] = []) {
  return m.ings.reduce((s, i) => { if (have.includes(i.g)) return s; const g = GROCERY.get(i.g)!; return s + (i.buy * size / g.pack) * g.price; }, 0);
}

export function mealNutrients(m: BudgetMeal, foods: Map<string, Food>, size = 1): Nutrients {
  return add(...m.ings.flatMap((i) => {
    const f = foods.get(i.code);
    return f ? [scale(f.n, i.eat * size)] : [];
  }));
}

export type DayPlan = Record<Slot, BudgetMeal>;
export interface ShopLine { g: Grocery; need: number; packs: number; cost: number }

export function shoppingList(days: DayPlan[], people: number, size: number, have: string[] = []): ShopLine[] {
  const need = new Map<string, number>();
  for (const d of days) for (const m of Object.values(d)) for (const i of m.ings)
    need.set(i.g, (need.get(i.g) ?? 0) + i.buy * size * people);
  return [...need].filter(([id]) => !have.includes(id)).map(([id, n]) => {
    const g = GROCERY.get(id)!;
    if (g.loose) { const kg = Math.ceil(n / 500) * 0.5; return { g, need: n, packs: kg, cost: kg * g.price }; }
    const packs = Math.ceil(n / g.pack - 0.02); // ignore tiny overflows (e.g. 1 % over a pack)
    return { g, need: n, packs: Math.max(1, packs), cost: Math.max(1, packs) * g.price };
  }).sort((a, b) => a.g.aisle.localeCompare(b.g.aisle) || a.g.name.localeCompare(b.g.name));
}

const PLAN_KEYS: NutrientKey[] = ['protein', 'fibre', 'iron', 'calcium', 'vitC', 'folate', 'vitB12', 'magnesium', 'zinc', 'potassium'];

/**
 * Builds a 7-day plan that covers as many nutrient targets as possible for the least money.
 * `thrift` trades nutrition for price: higher = cheaper. Batch-cook meals come back the next day as leftovers.
 */
export function buildPlan(opts: {
  foods: Map<string, Food>; t: Record<NutrientKey, number>; veg: boolean; size: number; thrift: number; gaps: NutrientKey[]; people: number; have?: string[];
}): DayPlan[] {
  const { foods, t, veg, size, thrift, gaps, people, have = [] } = opts;
  // What's left in the cupboard from packs already bought this week: reusing it costs nothing extra.
  const stock = new Map<string, number>();
  const extra = (m: BudgetMeal, commit = false) => m.ings.reduce((s, i) => {
    if (have.includes(i.g)) return s;
    const g = GROCERY.get(i.g)!; const need = i.buy * size * people; const inStock = stock.get(i.g) ?? 0;
    let cost = 0; let left = inStock - need;
    if (left < 0) {
      const step = g.loose ? 500 : g.pack; const n = Math.ceil(-left / step - 0.02);
      cost = n * (g.loose ? g.price / 2 : g.price); left += n * step;
    }
    if (commit) stock.set(i.g, Math.max(0, left));
    return s + cost;
  }, 0);
  const pool = BUDGET_MEALS.filter((m) => !veg || m.veg);
  const nut = new Map(pool.map((m) => [m.id, mealNutrients(m, foods, size)]));
  const days: DayPlan[] = [];
  const used = new Map<string, number>();
  const maxUses: Record<Slot, number> = { breakfast: 3, lunch: 3, dinner: 2, snack: 4 };
  for (let d = 0; d < 7; d++) {
    const day = {} as DayPlan;
    let sofar: Nutrients = {};
    for (const slot of ['dinner', 'lunch', 'breakfast', 'snack'] as Slot[]) {
      const prev = days[d - 1]?.[slot];
      // leftovers: a batch dinner cooked yesterday becomes today's lunch, if it was a fresh cook (not itself leftovers)
      if (slot === 'lunch' && d > 0 && days[d - 1].dinner.batch && (used.get(days[d - 1].dinner.id) ?? 0) < 3 && (veg ? days[d - 1].dinner.veg : true)) {
        const m = days[d - 1].dinner; day.lunch = m; used.set(m.id, (used.get(m.id) ?? 0) + 1); extra(m, true);
        sofar = add(sofar, nut.get(m.id)!); continue;
      }
      const options = pool.filter((m) => m.slot === slot && (used.get(m.id) ?? 0) < maxUses[slot] && m.id !== prev?.id
        && !(m.id === 'd-liver' && (used.get('d-liver') ?? 0) >= 1));
      // if everything has hit its weekly limit, allow repeats rather than leave a gap
      const choices = options.length ? options : pool.filter((m) => m.slot === slot && m.id !== 'd-liver');
      let best = choices[0]; let bestScore = -Infinity;
      for (const m of choices) {
        const n = nut.get(m.id)!;
        const cover = PLAN_KEYS.reduce((s, k) => {
          const before = Math.min(1, (sofar[k] ?? 0) / t[k]); const after = Math.min(1, ((sofar[k] ?? 0) + (n[k] ?? 0)) / t[k]);
          return s + (after - before) * (gaps.includes(k) ? 1.6 : 1);
        }, 0);
        const score = cover - thrift * (0.5 * extra(m) / people + 0.5 * servingCost(m, size, have)) - (used.get(m.id) ?? 0) * 0.08;
        if (score > bestScore) { bestScore = score; best = m; }
      }
      day[slot] = best; used.set(best.id, (used.get(best.id) ?? 0) + 1); extra(best, true);
      sofar = add(sofar, nut.get(best.id)!);
    }
    days.push(day);
  }
  return days;
}

export function planNutrition(days: DayPlan[], foods: Map<string, Food>, size: number): Nutrients {
  const total = add(...days.flatMap((d) => Object.values(d).map((m) => mealNutrients(m, foods, size))));
  const avg: Nutrients = {};
  for (const k in total) avg[k as NutrientKey] = (total[k as NutrientKey] ?? 0) / days.length;
  return avg;
}

export interface PlanResult { days: DayPlan[]; list: ShopLine[]; total: number; used: number; size: number; avg: Nutrients; overBudget: boolean }

/** Tries plans from most nutritious to cheapest and returns the best one that fits the weekly budget. Portions are sized to the calorie target. */
export function planForBudget(o: { foods: Map<string, Food>; t: Record<NutrientKey, number>; veg: boolean; gaps: NutrientKey[]; people: number; budget: number; have?: string[] }): PlanResult {
  const make = (thrift: number, size: number): PlanResult => {
    const days = buildPlan({ ...o, size, thrift });
    const list = shoppingList(days, o.people, size, o.have);
    const total = list.reduce((s, l) => s + l.cost, 0);
    const used = days.flatMap((d) => Object.values(d)).reduce((s, m) => s + servingCost(m, size, o.have), 0) * o.people;
    return { days, list, total, used, size, avg: planNutrition(days, o.foods, size), overBudget: total > o.budget };
  };
  const base = make(0.5, 1);
  const size = Math.min(1.6, Math.max(0.8, Math.round((o.t.kcal * 0.95 / Math.max(1, base.avg.kcal ?? 1)) * 20) / 20));
  let cheapest: PlanResult | undefined;
  for (const thrift of [0.3, 0.6, 1, 2, 4, 8, 16]) {
    const r = make(thrift, size);
    if (!r.overBudget) return r;
    if (!cheapest || r.total < cheapest.total) cheapest = r;
  }
  return cheapest!;
}
