import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Check, ChevronDown, ExternalLink, Leaf, Minus, Plus, RotateCcw, TriangleAlert } from 'lucide-react';
import { db } from '../lib/db';
import { useProfile } from '../lib/useProfile';
import { useGaps } from '../lib/useGaps';
import { fmt, NUTRIENT_INFO } from '../lib/nutrition';
import { guessLabel, loadFoods, makeItem } from '../lib/foods';
import { nowTime, today } from '../lib/dates';
import { announceLogged } from '../lib/quotes';
import { BASICS, GROCERY, PRICE_MONTH, PRICE_SOURCE, planForBudget, servingCost, type Aisle, type BudgetMeal, type PlanResult } from '../lib/budget';
import type { Food, NutrientKey, Slot } from '../lib/types';
import { Screen } from '../components/ui';

const SET_KEY = 'pw.budget';
const TICK_KEY = 'pw.budgetTicks';
interface Settings { budget: number; people: number; veg: boolean; basics: boolean }
const loadSettings = (): Settings => ({ budget: 30, people: 1, veg: false, basics: false, ...JSON.parse(localStorage.getItem(SET_KEY) ?? '{}') });

const SLOTS: Slot[] = ['breakfast', 'lunch', 'dinner', 'snack'];
const AISLES: Aisle[] = ['Fruit & veg', 'Bakery', 'Fridge', 'Freezer', 'Cupboard'];
const CHECK: NutrientKey[] = ['kcal', 'protein', 'fibre', 'iron', 'calcium', 'vitC', 'folate', 'vitB12', 'vitD'];
const LOW_TIP: Partial<Record<NutrientKey, string>> = {
  vitD: 'Hard to get from food. The NHS advises everyone to consider a 10 µg vitamin D supplement in autumn and winter, and own-brand ones are cheap.',
  vitB12: 'Add milk, eggs or a fortified breakfast cereal. If you eat no animal foods, a B12 supplement or fortified foods are needed.',
  calcium: 'A glass of milk, a pot of yoghurt or a little more cheese closes this gap cheaply.',
  iron: 'Beans, lentils and the liver dinner are the cheapest iron. Have vitamin C (an orange) with them to absorb more.',
  vitC: 'Add an orange or extra veg: frozen veg counts and is as nutritious as fresh.',
  protein: 'Swap a snack for an egg, a glass of milk or half a tin of tuna, or add extra lentils or beans to dinners. Cheap protein that also keeps you full.',
  kcal: 'Add a snack such as peanut butter toast or a banana to reach your calories.',
};
const money = (v: number) => `£${v.toFixed(2)}`;

export default function Budget() {
  const { profile, t } = useProfile();
  const g = useGaps(t);
  const [s, setS] = useState<Settings>(loadSettings);
  const [foods, setFoods] = useState<Map<string, Food>>();
  const [tab, setTab] = useState<'plan' | 'shop' | 'check'>('plan');
  const [open, setOpen] = useState<string | null>(null);
  const [ticks, setTicks] = useState<string[]>(() => JSON.parse(localStorage.getItem(TICK_KEY) ?? '[]'));
  const [logged, setLogged] = useState<string | null>(null);

  useEffect(() => { loadFoods().then((f) => setFoods(new Map(f.map((x) => [x.code, x])))); }, []);
  useEffect(() => { localStorage.setItem(SET_KEY, JSON.stringify(s)); }, [s]);
  useEffect(() => { localStorage.setItem(TICK_KEY, JSON.stringify(ticks)); }, [ticks]);

  const gapKey = (g?.gaps ?? []).join(',');
  const plan: PlanResult | undefined = useMemo(() => {
    if (!foods || !t) return undefined;
    return planForBudget({ foods, t, veg: s.veg, gaps: g?.gaps ?? [], people: s.people, budget: s.budget, have: s.basics ? BASICS : [] });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [foods, t, s.veg, s.people, s.budget, s.basics, gapKey]);

  if (!t || !profile) return null;
  const set = (p: Partial<Settings>) => setS((x) => ({ ...x, ...p }));
  const carryOver = plan ? Math.max(0, plan.total - plan.used) : 0;

  async function log(m: BudgetMeal, slot: Slot) {
    if (!foods || !plan) return;
    const items = m.ings.flatMap((i) => {
      const f = foods.get(i.code); const grams = Math.round(i.eat * plan.size);
      return f && grams > 0 ? [makeItem(f, { mode: guessLabel(f).mode, grams }, profile!.plateCm)] : [];
    });
    await db.meals.add({ date: today(), time: nowTime(), slot, items, createdAt: Date.now() });
    setLogged(`${m.id}-${slot}`); announceLogged();
  }

  return (
    <Screen title="Eat well for less" sub="Budget meal plan" back="/ideas">
      <section className="night flex flex-col gap-3 p-3.5 shadow-comic" aria-label="Your budget">
        <div className="flex items-center justify-between gap-2">
          <label htmlFor="budget" className="text-sm font-semibold text-soft">Weekly food budget</label>
          <div className="flex items-center gap-1.5">
            <button className="flex size-10 items-center justify-center rounded-full border-2 border-night-line text-soft" aria-label="£5 less" onClick={() => set({ budget: Math.max(10, s.budget - 5) })}><Minus size={16} aria-hidden /></button>
            <span className="num text-3xl font-bold text-neon">£</span>
            <input id="budget" type="number" inputMode="numeric" min={10} max={300} value={s.budget}
              onChange={(e) => set({ budget: Math.min(300, Math.max(0, +e.target.value || 0)) })}
              className="num w-16 rounded-lg border-2 border-night-line bg-night-2 px-1 text-center text-2xl font-bold text-neon" />
            <button className="flex size-10 items-center justify-center rounded-full border-2 border-night-line text-soft" aria-label="£5 more" onClick={() => set({ budget: Math.min(300, s.budget + 5) })}><Plus size={16} aria-hidden /></button>
          </div>
        </div>
        <div className="flex items-center justify-between gap-2">
          <span className="text-sm font-semibold text-soft" id="people-label">People eating</span>
          <div className="flex items-center gap-1.5" role="group" aria-labelledby="people-label">
            <button className="flex size-10 items-center justify-center rounded-full border-2 border-night-line text-soft" aria-label="One fewer person" onClick={() => set({ people: Math.max(1, s.people - 1) })}><Minus size={16} aria-hidden /></button>
            <span className="num w-8 text-center text-2xl font-bold text-neon" aria-live="polite">{s.people}</span>
            <button className="flex size-10 items-center justify-center rounded-full border-2 border-night-line text-soft" aria-label="One more person" onClick={() => set({ people: Math.min(6, s.people + 1) })}><Plus size={16} aria-hidden /></button>
          </div>
        </div>
        <label className="flex items-center gap-2 text-sm font-semibold"><input type="checkbox" checked={s.veg} onChange={(e) => set({ veg: e.target.checked })} className="size-5 accent-[#C4F25A]" /><Leaf size={16} aria-hidden />Vegetarian</label>
        <label className="flex items-center gap-2 text-sm font-semibold"><input type="checkbox" checked={s.basics} onChange={(e) => set({ basics: e.target.checked })} className="size-5 accent-[#C4F25A]" />I already have oil, oats, rice &amp; pasta</label>
      </section>

      {!plan ? <p className="card m-0 p-3 text-sm">Planning your week…</p> : (
        <>
          <section className={`card flex flex-col gap-1.5 p-3.5 ${plan.overBudget ? '' : 'shadow-comic'}`} aria-live="polite">
            <div className="flex items-baseline justify-between gap-2">
              <span className="text-sm font-semibold text-muted">This week’s shop</span>
              <span><span className="num text-3xl font-bold">{money(plan.total)}</span> <span className="text-sm text-muted">of {money(s.budget)}</span></span>
            </div>
            <span className={`self-start rounded-full border-2 border-ink px-2 py-0.5 text-[12px] font-bold ${plan.overBudget ? 'bg-sun' : 'bg-mint'}`}>
              {plan.overBudget ? `${money(plan.total - s.budget)} over budget` : `Fits your budget · ${money(plan.total / 7 / s.people)} a day each`}
            </span>
            {plan.overBudget && <p className="m-0 text-sm">This is the cheapest balanced week we can plan for {s.people === 1 ? 'you' : `${s.people} people`} at average UK prices. {s.basics ? '' : 'If you already have oil, oats, rice and pasta, tick that above. '}Budget supermarkets and own-brand ranges are usually cheaper than these averages.</p>}
            {carryOver >= 1 && <p className="m-0 text-sm text-muted">About {money(carryOver)} of this is part-used packs (like cheese, peanut butter and bread) that last into next week, so later weeks cost less.</p>}
            <p className="m-0 text-sm text-muted">Portions are sized for your {fmt(t.kcal)} kcal a day{plan.size !== 1 ? ` (${Math.round(plan.size * 100)}% of a standard serving)` : ''}.</p>
          </section>

          <div className="grid grid-cols-3 gap-1" role="tablist" aria-label="Plan views">
            {([['plan', 'Week plan'], ['shop', 'Shopping list'], ['check', 'Nutrition']] as const).map(([id, label]) => (
              <button key={id} role="tab" aria-selected={tab === id} aria-controls={`panel-${id}`} onClick={() => setTab(id)}
                className={`btn min-h-11 px-2 text-[13px] ${tab === id ? 'btn-dark' : ''}`}>{label}</button>
            ))}
          </div>

          {tab === 'plan' && (
            <div id="panel-plan" role="tabpanel" className="flex flex-col gap-2.5">
              {plan.days.map((d, i) => (
                <article key={i} className="card flex flex-col p-3">
                  <h3 className="m-0 pb-1 font-display text-base">Day {i + 1}</h3>
                  {SLOTS.map((slot) => {
                    const m = d[slot]; const key = `${i}-${slot}`;
                    const leftovers = slot === 'lunch' && i > 0 && plan.days[i - 1].dinner.id === m.id;
                    const cookDouble = slot === 'dinner' && plan.days[i + 1]?.lunch.id === m.id;
                    const isOpen = open === key;
                    return (
                      <div key={slot} className="border-t-2 border-dashed border-ink/15 first-of-type:border-t-0">
                        <button className="flex min-h-11 w-full items-center gap-2 py-1.5 text-left" aria-expanded={isOpen} onClick={() => setOpen(isOpen ? null : key)}>
                          <span className="w-[72px] shrink-0 text-[11px] font-bold tracking-wide text-muted uppercase">{slot}</span>
                          <span className="grow text-sm font-semibold leading-snug">{m.name}
                            {leftovers && <span className="ml-1.5 rounded-full bg-lilac px-1.5 py-0.5 text-[10px] font-bold whitespace-nowrap">Leftovers</span>}
                            {cookDouble && <span className="ml-1.5 rounded-full bg-sun px-1.5 py-0.5 text-[10px] font-bold whitespace-nowrap">Cook double</span>}
                          </span>
                          <span className="num shrink-0 text-sm text-muted">{money(servingCost(m, plan.size, s.basics ? BASICS : []))}</span>
                          <ChevronDown size={16} className={`shrink-0 transition-transform ${isOpen ? 'rotate-180' : ''}`} aria-hidden />
                        </button>
                        {isOpen && (
                          <div className="flex flex-col gap-2 pb-2.5 pl-1">
                            <ul className="m-0 flex list-disc flex-col gap-0.5 pl-5 text-sm">
                              {m.ings.map((ing) => {
                                const gr = GROCERY.get(ing.g)!; const amt = ing.buy * plan.size * s.people;
                                return <li key={ing.g}>{gr.unit === 'each' ? `${Math.round(amt * 10) / 10} × ` : `${Math.round(amt / 5) * 5} ${gr.unit} `}{gr.name.toLowerCase()}</li>;
                              })}
                            </ul>
                            <ol className="m-0 flex list-decimal flex-col gap-0.5 pl-5 text-sm">{m.steps.map((st) => <li key={st}>{st}</li>)}</ol>
                            {(s.people > 1 || cookDouble) && <p className="m-0 text-xs font-semibold">
                              {s.people > 1 ? `Amounts are for ${s.people} people. ` : ''}{cookDouble ? 'Cook double: make twice this and keep half in the fridge for tomorrow’s lunch.' : ''}</p>}
                            {m.caution && <p className="m-0 flex gap-1.5 rounded-xl bg-sun px-2 py-1.5 text-[12px] font-semibold"><TriangleAlert size={14} className="mt-0.5 shrink-0" aria-hidden />{m.caution}</p>}
                            {logged === `${m.id}-${slot}`
                              ? <Link to="/" className="btn min-h-10 self-start bg-mint px-3 text-sm no-underline"><Check size={16} aria-hidden />Logged · view day</Link>
                              : <button className="btn btn-dark min-h-10 self-start px-3 text-sm" onClick={() => log(m, slot)}><Plus size={16} aria-hidden />I ate this ({slot})</button>}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </article>
              ))}
            </div>
          )}

          {tab === 'shop' && (
            <div id="panel-shop" role="tabpanel" className="flex flex-col gap-2.5">
              {AISLES.map((aisle) => {
                const lines = plan.list.filter((l) => l.g.aisle === aisle);
                if (!lines.length) return null;
                return (
                  <section key={aisle} className="card flex flex-col p-3" aria-label={aisle}>
                    <h3 className="m-0 pb-1 font-display text-base">{aisle}</h3>
                    {lines.map((l) => {
                      const done = ticks.includes(l.g.id);
                      return (
                        <label key={l.g.id} className="flex min-h-11 items-center gap-2.5 border-t-2 border-dashed border-ink/15 py-1 first-of-type:border-t-0">
                          <input type="checkbox" checked={done} className="size-5 shrink-0 accent-[#1D4A2A]"
                            onChange={() => setTicks((x) => done ? x.filter((id) => id !== l.g.id) : [...x, l.g.id])} />
                          <span className={`flex grow flex-col ${done ? 'text-muted line-through' : ''}`}>
                            <span className="text-sm font-semibold">{l.g.name}</span>
                            <span className="text-xs text-muted">{l.g.loose ? `${l.packs} kg loose` : l.g.packLabel === 'each' ? `Buy ${l.packs}` : `${l.packs} × ${l.g.packLabel}`}</span>
                          </span>
                          <span className="num shrink-0 text-sm font-semibold">{money(l.cost)}</span>
                        </label>
                      );
                    })}
                  </section>
                );
              })}
              <div className="flex items-center justify-between gap-2 px-1">
                <span className="text-sm font-bold">Total {money(plan.total)}</span>
                {ticks.length > 0 && <button className="btn min-h-10 px-3 text-sm" onClick={() => setTicks([])}><RotateCcw size={14} aria-hidden />Clear ticks</button>}
              </div>
              {s.basics && <p className="m-0 px-1 text-xs text-muted">Not listed because you have them: oil, oats, rice and pasta.</p>}
            </div>
          )}

          {tab === 'check' && (
            <div id="panel-check" role="tabpanel" className="card flex flex-col gap-2 p-3.5">
              <p className="m-0 text-sm text-muted">An average day on this plan, per person, against your targets.</p>
              {CHECK.map((k) => {
                const v = plan.avg[k] ?? 0; const pct = (v / t[k]) * 100; const low = pct < 70;
                return (
                  <div key={k} className="flex flex-col gap-1">
                    <div className="flex items-baseline justify-between gap-2 text-sm">
                      <span className="font-semibold">{k === 'kcal' ? 'Calories' : NUTRIENT_INFO[k].label}</span>
                      <span className={low ? 'font-bold text-coral' : 'text-muted'}>{fmt(v, NUTRIENT_INFO[k].unit)} · {Math.round(pct)}%</span>
                    </div>
                    <div className="h-2.5 overflow-hidden rounded-full border-2 border-ink bg-white" aria-hidden>
                      <div className={`h-full ${low ? 'bg-coral' : 'bg-mint'}`} style={{ width: `${Math.min(100, pct)}%` }} />
                    </div>
                    {low && LOW_TIP[k] && <p className="m-0 text-xs">{LOW_TIP[k]}{k === 'vitD' && <> <a href="https://www.nhs.uk/conditions/vitamins-and-minerals/vitamin-d/" target="_blank" rel="noopener noreferrer" className="font-bold">NHS advice<span className="sr-only"> (opens in a new tab)</span></a></>}</p>}
                  </div>
                );
              })}
              <p className="m-0 text-xs text-muted">Salt: {fmt(plan.avg.salt ?? 0, 'g')} a day (limit 6 g). Nutrition from CoFID for the portions shown.</p>
            </div>
          )}

          <section className="card flex flex-col gap-1.5 p-3.5">
            <h3 className="m-0 font-display text-base">Help with food costs</h3>
            <p className="m-0 text-sm">If you’re pregnant or have a child under 4 and get certain benefits, the NHS Healthy Start scheme gives you money each week for milk, fruit and veg, plus free vitamins.</p>
            <a href="https://www.healthystart.nhs.uk/" target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 self-start text-sm font-bold">Check Healthy Start <ExternalLink size={14} aria-hidden /><span className="sr-only">(opens in a new tab)</span></a>
          </section>
          <p className="m-0 text-xs text-muted">Prices are average UK shop prices for {PRICE_MONTH} from the <a href={PRICE_SOURCE} target="_blank" rel="noopener noreferrer">Office for National Statistics</a> (Open Government Licence). Your shop may be cheaper at budget supermarkets. Recipes are our own simple versions.</p>
        </>
      )}
    </Screen>
  );
}
