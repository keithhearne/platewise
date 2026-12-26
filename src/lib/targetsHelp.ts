import type { NutrientKey } from './types';

/**
 * Ways to close a nutrient gap: supplements (UK NHS guidance, checked 26 Dec 2026),
 * home dishes (with links to recipe searches), and eating out (cuisines whose usual dishes are rich in it).
 * Kept deliberately general: this is food guidance, not medical advice.
 */

export interface SupplementAdvice {
  title: string;          // what to look for
  dose?: string;          // NHS public guidance, where it gives one
  safeMax: string;        // NHS "unlikely to cause harm" level for supplements
  when: string;           // who it's for / food-first note
  caution?: string;
  nhs: string;            // NHS page
  foodFirst?: boolean;    // NHS says diet should be enough for most people
}

const NHS = 'https://www.nhs.uk/conditions/vitamins-and-minerals/';

export const SUPPLEMENTS: Partial<Record<NutrientKey, SupplementAdvice>> = {
  vitD: {
    title: 'Vitamin D3 (cholecalciferol) 10 µg / 400 IU',
    dose: '10 µg a day',
    safeMax: 'Do not take more than 100 µg (4,000 IU) a day, as it could be harmful',
    when: 'The UK government advises everyone to consider 10 µg a day in autumn and winter (October to March), and all year if you are rarely outdoors or usually cover your skin.',
    nhs: `${NHS}vitamin-d/`,
  },
  vitB12: {
    title: 'Vitamin B12 (cyanocobalamin or methylcobalamin)',
    safeMax: '2 mg (2,000 µg) a day or less from supplements is unlikely to cause harm',
    when: 'Most people get enough from meat, fish, eggs and dairy. Vegans, and many people over 60, may need a supplement or B12-fortified foods.',
    nhs: `${NHS}vitamin-b/`,
    foodFirst: true,
  },
  folate: {
    title: 'Folic acid 400 µg',
    dose: '400 µg a day if you could become pregnant',
    safeMax: '1 mg a day or less of folic acid is unlikely to cause harm',
    when: 'The NHS advises 400 µg of folic acid daily when trying for a baby and until 12 weeks of pregnancy. Otherwise a varied diet with greens, pulses and fortified cereals should be enough.',
    nhs: `${NHS}vitamin-b/`,
    foodFirst: true,
  },
  iron: {
    title: 'Iron (ferrous fumarate / sulphate), only if advised',
    safeMax: '17 mg a day or less from supplements is unlikely to cause harm',
    when: 'Most people can get enough iron from food. Low iron should be confirmed with a blood test, so talk to your GP or pharmacist before taking an iron supplement.',
    caution: 'Too much iron causes stomach upset and constipation. Keep iron supplements away from children.',
    nhs: `${NHS}iron/`,
    foodFirst: true,
  },
  calcium: {
    title: 'Calcium (often combined with vitamin D)',
    safeMax: '1,500 mg a day or less from supplements is unlikely to cause harm',
    when: 'Dairy, fortified plant milks, tofu, greens and bread usually cover it. A supplement may help if you avoid dairy, and is sometimes advised for bone health.',
    nhs: `${NHS}calcium/`,
    foodFirst: true,
  },
  magnesium: {
    title: 'Magnesium (citrate or glycinate)',
    safeMax: '400 mg a day or less from supplements is unlikely to cause harm',
    when: 'Wholegrains, nuts, seeds, pulses and green vegetables are good sources and should be enough for most people.',
    caution: 'High doses can cause diarrhoea. Check with a pharmacist if you take other medicines or have kidney problems.',
    nhs: `${NHS}others/`,
    foodFirst: true,
  },
  vitC: {
    title: 'Vitamin C',
    safeMax: 'Less than 1,000 mg a day from supplements is unlikely to cause harm',
    when: 'A couple of portions of fruit and vegetables a day usually covers it, so a supplement is rarely needed.',
    nhs: `${NHS}vitamin-c/`,
    foodFirst: true,
  },
  protein: {
    title: 'Protein powder (whey or plant-based), optional',
    safeMax: 'No set limit: food first, and use powder to top up rather than replace meals',
    when: 'Eggs, dairy, fish, meat, pulses and tofu are usually enough. A shake can help if you train hard or have a small appetite.',
    caution: 'Check with your GP first if you have kidney problems.',
    nhs: 'https://www.nhs.uk/live-well/eat-well/food-types/',
    foodFirst: true,
  },
  fibre: {
    title: 'Psyllium husk or other fibre supplement, optional',
    safeMax: 'Build up slowly and drink plenty of water',
    when: 'Wholegrains, pulses, fruit and vegetables are the best way to reach 25–30 g a day. Fibre supplements can help short-term.',
    nhs: 'https://www.nhs.uk/live-well/eat-well/digestive-health/how-to-get-more-fibre-into-your-diet/',
    foodFirst: true,
  },
};

export const SUPPLEMENT_SOURCING = [
  'Buy from a UK pharmacy or a well-known retailer. Pharmacists can check a supplement is safe with any medicines you take.',
  'In the UK and EU, food supplements must list the amount per dose and may not claim to treat illness. Be wary of products that do.',
  'Choose the dose you need rather than "mega-dose" products, and count multivitamins too so you stay under the safe levels above.',
  'Pregnant, breastfeeding, on medication, or with a health condition? Ask your GP or pharmacist first.',
];

export interface Dish { name: string; why: string; search: string; for: NutrientKey[] }

/** Home-cooked dishes that are good sources; each links to recipe searches rather than one fixed recipe. */
export const DISHES: Dish[] = [
  { name: 'Grilled salmon with greens', why: 'Oily fish is one of the few foods rich in vitamin D, plus B12 and omega-3', search: 'baked salmon greens', for: ['vitD', 'vitB12', 'protein'] },
  { name: 'Mackerel or sardines on toast', why: 'Cheap oily fish with vitamin D, B12 and calcium (from the soft bones)', search: 'sardines on toast', for: ['vitD', 'vitB12', 'calcium'] },
  { name: 'Mushroom & egg omelette', why: 'Eggs give vitamin D and B12; UV-grown mushrooms add more vitamin D', search: 'mushroom omelette', for: ['vitD', 'vitB12', 'protein'] },
  { name: 'Red lentil & spinach dal', why: 'Lentils and spinach are rich in iron, folate, fibre and magnesium', search: 'lentil spinach dal', for: ['iron', 'folate', 'fibre', 'magnesium'] },
  { name: 'Beef & bean chilli', why: 'Red meat gives easily absorbed iron and B12; beans add fibre and folate', search: 'beef bean chilli', for: ['iron', 'vitB12', 'fibre', 'protein'] },
  { name: 'Chickpea & sweet potato curry', why: 'Chickpeas are a good plant source of iron, folate, fibre and magnesium', search: 'chickpea sweet potato curry', for: ['iron', 'folate', 'fibre', 'magnesium'] },
  { name: 'Steak with peppers & broccoli', why: 'Iron from beef; vitamin C from peppers and broccoli helps you absorb it', search: 'steak stir fry broccoli', for: ['iron', 'vitB12', 'vitC', 'protein'] },
  { name: 'Overnight oats with seeds & berries', why: 'Oats, seeds and berries give fibre and magnesium; made with milk for calcium', search: 'overnight oats berries', for: ['fibre', 'magnesium', 'calcium'] },
  { name: 'Tofu & vegetable stir-fry', why: 'Calcium-set tofu is high in calcium; greens add folate and vitamin C', search: 'tofu vegetable stir fry', for: ['calcium', 'folate', 'vitC', 'protein'] },
  { name: 'Greek yogurt with nuts & fruit', why: 'Yogurt brings calcium, protein and B12; nuts add magnesium', search: 'greek yogurt bowl', for: ['calcium', 'protein', 'magnesium', 'vitB12'] },
  { name: 'Spinach & ricotta cannelloni', why: 'Cheese for calcium; spinach for folate', search: 'spinach ricotta cannelloni', for: ['calcium', 'folate'] },
  { name: 'Wholemeal pasta with broccoli & pesto', why: 'Wholegrains and broccoli add fibre, folate and magnesium', search: 'wholemeal pasta broccoli', for: ['fibre', 'folate', 'magnesium'] },
  { name: 'Chicken & roasted pepper traybake', why: 'Lean protein; peppers are one of the richest sources of vitamin C', search: 'chicken pepper traybake', for: ['protein', 'vitC'] },
  { name: 'Mixed bean & vegetable soup', why: 'Beans and vegetables pack fibre, folate and magnesium', search: 'bean vegetable soup', for: ['fibre', 'folate', 'magnesium'] },
  { name: 'Prawn & mango salad', why: 'Mango, peppers and leaves are high in vitamin C; prawns add B12', search: 'prawn mango salad', for: ['vitC', 'vitB12', 'protein'] },
];

export const recipeLinks = (q: string) => [
  { site: 'BBC Good Food', url: `https://www.bbcgoodfood.com/search?q=${encodeURIComponent(q)}` },
  { site: 'NHS Healthier Families', url: 'https://www.nhs.uk/healthier-families/recipes/' },
];

/** Cuisines (OpenStreetMap "cuisine" values) whose usual dishes are good for each nutrient, with what to order. */
export const CUISINES: Partial<Record<NutrientKey, { cuisines: string[]; order: string; veg?: string }>> = {
  vitD: { cuisines: ['japanese', 'sushi', 'seafood', 'fish', 'fish_and_chips', 'portuguese', 'scandinavian'], order: 'salmon, mackerel or sardine dishes (grilled rather than fried)', veg: 'eggs or mushroom dishes' },
  vitB12: { cuisines: ['steak_house', 'seafood', 'japanese', 'sushi', 'burger', 'greek', 'turkish', 'korean'], order: 'fish, seafood, beef or egg dishes', veg: 'egg- or cheese-based dishes' },
  iron: { cuisines: ['steak_house', 'indian', 'lebanese', 'turkish', 'persian', 'ethiopian', 'korean'], order: 'a steak, lamb dishes, or lentil & spinach curries (saag, dal)', veg: 'dal, chana masala or falafel with salad' },
  folate: { cuisines: ['indian', 'vegetarian', 'vegan', 'lebanese', 'mexican', 'ethiopian'], order: 'chickpea, lentil or bean dishes with leafy greens', veg: 'any pulse-based main' },
  fibre: { cuisines: ['indian', 'mexican', 'lebanese', 'vegetarian', 'vegan', 'ethiopian', 'middle_eastern'], order: 'bean burritos, dal, falafel or vegetable-heavy dishes', veg: 'bean or lentil dishes with wholegrains' },
  magnesium: { cuisines: ['vegetarian', 'vegan', 'mexican', 'indian', 'japanese', 'lebanese'], order: 'beans, lentils, tofu, nuts and seeds, wholegrain rice', veg: 'tofu or bean dishes' },
  calcium: { cuisines: ['italian', 'pizza', 'greek', 'indian', 'french', 'japanese'], order: 'cheese dishes, paneer, halloumi or tofu', veg: 'paneer, halloumi or tofu dishes' },
  vitC: { cuisines: ['thai', 'vietnamese', 'mexican', 'chinese', 'salad', 'korean'], order: 'dishes heavy in peppers, broccoli, greens or fresh salsa', veg: 'vegetable stir-fries and salads' },
  protein: { cuisines: ['steak_house', 'greek', 'turkish', 'japanese', 'korean', 'chicken', 'seafood'], order: 'grilled meat, fish, souvlaki or tofu dishes', veg: 'tofu, tempeh, halloumi or bean dishes' },
};

export interface Place { id: string; name: string; cuisine: string[]; lat: number; lon: number; distM: number; url: string; fast: boolean }

function distance(lat1: number, lon1: number, lat2: number, lon2: number) {
  const R = 6371000, toRad = (d: number) => (d * Math.PI) / 180;
  const a = Math.sin(toRad(lat2 - lat1) / 2) ** 2 + Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(toRad(lon2 - lon1) / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(a));
}

/**
 * Restaurants within radiusM from OpenStreetMap (Overpass API, free, no key).
 * Only a rounded location (~100 m) is sent, and nothing is stored.
 */
export async function nearbyRestaurants(lat: number, lon: number, radiusM = 1500): Promise<Place[]> {
  const rlat = +lat.toFixed(3), rlon = +lon.toFixed(3);
  const q = `[out:json][timeout:20];nwr["amenity"~"^(restaurant|fast_food|cafe)$"]["cuisine"](around:${radiusM},${rlat},${rlon});out center 200;`;
  const r = await fetch('https://overpass-api.de/api/interpreter', { method: 'POST', body: new URLSearchParams({ data: q }) });
  if (!r.ok) throw new Error(`OpenStreetMap search failed (${r.status})`);
  const j = await r.json();
  return (j.elements as { type: string; id: number; lat?: number; lon?: number; center?: { lat: number; lon: number }; tags?: Record<string, string> }[])
    .filter((e) => e.tags?.name)
    .map((e) => {
      const plat = e.lat ?? e.center!.lat, plon = e.lon ?? e.center!.lon;
      return {
        id: `${e.type}/${e.id}`, name: e.tags!.name, lat: plat, lon: plon,
        cuisine: (e.tags!.cuisine ?? '').toLowerCase().split(/[;,]\s*/).filter(Boolean),
        distM: Math.round(distance(lat, lon, plat, plon)),
        fast: e.tags!.amenity === 'fast_food' || !!e.tags!.brand,
        url: `https://www.openstreetmap.org/${e.type}/${e.id}`,
      };
    })
    // Independent sit-down places first (chains and takeaways after), then by distance.
    .sort((a, b) => Number(a.fast) - Number(b.fast) || a.distM - b.distM);
}

/** Turns a typed town or postcode into coordinates (OpenStreetMap Nominatim, free). */
export async function geocode(q: string): Promise<{ lat: number; lon: number; label: string } | null> {
  const r = await fetch(`https://nominatim.openstreetmap.org/search?format=json&limit=1&q=${encodeURIComponent(q)}`, { headers: { 'Accept-Language': 'en' } });
  if (!r.ok) throw new Error(`Place search failed (${r.status})`);
  const [hit] = await r.json();
  return hit ? { lat: +hit.lat, lon: +hit.lon, label: hit.display_name.split(',').slice(0, 2).join(',') } : null;
}

export const prettyCuisine = (c: string) => c.replace(/_/g, ' ').replace(/\b\w/, (m) => m.toUpperCase());
