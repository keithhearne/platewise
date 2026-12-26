// Builds public/data/foods.json from the UK CoFID 2021 dataset (Open Government Licence v3.0).
// Values are per 100 g of edible food. "N" (not measured) -> null, "Tr" (trace) -> 0.
import { createRequire } from 'node:module';
import { writeFileSync } from 'node:fs';
const require = createRequire(import.meta.url);
const XLSX = require('xlsx');

const wb = XLSX.readFile(new URL('../data-raw/cofid-2021.xlsx', import.meta.url).pathname);

function table(sheet) {
  const rows = XLSX.utils.sheet_to_json(wb.Sheets[sheet], { header: 1, raw: false });
  const codes = rows[1];
  const out = new Map();
  for (const r of rows.slice(3)) {
    if (!r || !r[0] || !/^\d/.test(String(r[0]))) continue;
    const o = { name: r[1], desc: r[2], group: r[3] };
    codes.forEach((c, i) => { if (c) o[c] = r[i]; });
    out.set(String(r[0]).trim(), o);
  }
  return out;
}
const num = (v) => {
  if (v == null || v === '') return null;
  const s = String(v).trim();
  if (/^tr$/i.test(s)) return 0;
  const n = parseFloat(s.replace(/[^\d.\-]/g, ''));
  return Number.isFinite(n) ? n : null;
};

const factors = new Map();
{
  const rows = XLSX.utils.sheet_to_json(wb.Sheets['1.2 Factors'], { header: 1, raw: false });
  for (const r of rows.slice(3)) if (r && r[0]) factors.set(String(r[0]).trim(), { sg: num(r[8]) });
}
const prox = table('1.3 Proximates');
const inorg = table('1.4 Inorganics');
const vit = table('1.5 Vitamins');

const foods = [];
for (const [code, p] of prox) {
  const i = inorg.get(code) || {};
  const v = vit.get(code) || {};
  const kcal = num(p.KCALS);
  if (kcal == null) continue;
  const fibre = num(p.AOACFIB) ?? num(p.ENGFIB);
  const na = num(i.NA);
  const n = {
    kcal, protein: num(p.PROT), fat: num(p.FAT), carbs: num(p.CHO), sugars: num(p.TOTSUG),
    fibre, satfat: num(p.SATFOD), omega3: num(p.TOTn3PFOD),
    salt: na == null ? null : +(na * 2.5 / 1000).toFixed(2),
    potassium: num(i.K), calcium: num(i.CA), magnesium: num(i.MG), iron: num(i.FE), zinc: num(i.ZN),
    iodine: num(i.I), selenium: num(i.SE),
    vitA: num(v.RETEQU), vitD: num(v.VITD), vitE: num(v.VITE), thiamin: num(v.THIA), riboflavin: num(v.RIBO),
    niacin: num(v.NIACEQU), vitB6: num(v.VITB6), vitB12: num(v.VITB12), folate: num(v.FOLT), vitC: num(v.VITC),
  };
  for (const k of Object.keys(n)) if (n[k] == null) delete n[k];
  foods.push({ code, name: p.name.trim(), group: (p.group || '').trim(), sg: factors.get(code)?.sg ?? undefined, n });
}
foods.sort((a, b) => a.name.localeCompare(b.name));
writeFileSync(new URL('../public/data/foods.json', import.meta.url), JSON.stringify(foods));
console.log('foods:', foods.length);
