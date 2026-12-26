import { announceLogged } from '../lib/quotes';
import { useEffect, useMemo, useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { Check, ChevronRight, ExternalLink, Leaf, PiggyBank, Plus } from 'lucide-react';
import { Link } from 'react-router-dom';
import { db } from '../lib/db';
import { useProfile } from '../lib/useProfile';
import { useGaps } from '../lib/useGaps';
import { add, dayTotals, fmt, NUTRIENT_INFO, RADAR_KEYS } from '../lib/nutrition';
import { loadFoods, loadLabels, makeItem } from '../lib/foods';
import { nowTime, today } from '../lib/dates';
import { FOCUSES, guessSlot, LINKED_RECIPES, MEAL_IDEAS, type Focus, type MealIdea } from '../lib/mealIdeas';
import type { MealItem, NutrientKey, Nutrients, Slot } from '../lib/types';
import { Screen } from '../components/ui';

type Source = 'all' | 'ours' | 'NHS Healthier Families' | 'BBC Good Food';
const SOURCES: { id: Source; label: string }[] = [
  { id: 'all', label: 'All' }, { id: 'ours', label: 'Quick' }, { id: 'NHS Healthier Families', label: 'NHS' }, { id: 'BBC Good Food', label: 'BBC Good Food' },
];
const SLOTS: Slot[] = ['breakfast', 'lunch', 'dinner', 'snack'];
const GREETING: Record<Slot, string> = { breakfast: "It's breakfast time", lunch: "It's lunchtime", dinner: "It's dinner time", snack: 'Time for a snack?' };

interface Built { idea: MealIdea; items: MealItem[]; n: Nutrients }

function rank(list: Built[], focus: Focus, slot: Slot, left: number, gaps: NutrientKey[], t: Record<NutrientKey, number>): Built[] {
  const v = (b: Built, k: NutrientKey) => b.n[k] ?? 0;
  switch (focus) {
    case 'protein': return [...list].sort((a, b) => v(b, 'protein') - v(a, 'protein'));
    case 'carbs': return [...list].sort((a, b) => v(b, 'carbs') - v(a, 'carbs'));
    case 'lowcarb': return list.filter((b) => v(b, 'carbs') < 30).sort((a, b) => v(b, 'protein') - v(a, 'protein'));
    case 'fatprotein': return list.filter((b) => v(b, 'fat') >= (slot === 'snack' ? 8 : 12) && v(b, 'protein') >= (slot === 'snack' ? 8 : 15))
      .sort((a, b) => v(b, 'fat') + v(b, 'protein') - v(a, 'fat') - v(a, 'protein'));
    case 'fibre': return [...list].sort((a, b) => v(b, 'fibre') - v(a, 'fibre'));
    case 'light': return list.filter((b) => v(b, 'kcal') <= (slot === 'snack' ? 250 : 450)).sort((a, b) => v(b, 'protein') / v(b, 'kcal') - v(a, 'protein') / v(a, 'kcal'));
    case 'foryou': {
      // Covers your gaps (each up to a third of the daily target), stays within calories left, and has decent protein.
      const score = (b: Built) => {
        const gap = gaps.reduce((s, k) => s + Math.min(1, v(b, k) / (t[k] / 3)), 0);
        const over = Math.max(0, v(b, 'kcal') - Math.max(left, 0));
        return gap + Math.min(1, v(b, 'protein') / 30) * 0.5 - over / 300;
      };
      return [...list].sort((a, b) => score(b) - score(a));
    }
  }
}

export default function Ideas() {
  const { profile, t } = useProfile();
  const g = useGaps(t);
  const [slot, setSlot] = useState<Slot>(() => guessSlot());
  const guessed = useMemo(() => guessSlot(), []);
  const [focus, setFocus] = useState<Focus>('foryou');
  const [veg, setVeg] = useState(false);
  const [source, setSource] = useState<Source>('all');
  const [built, setBuilt] = useState<Built[]>([]);
  const [logged, setLogged] = useState<string | null>(null);

  const d = today();
  const meals = useLiveQuery(() => db.meals.where('date').equals(d).toArray(), [d]);
  const exercise = useLiveQuery(() => db.exercise.where('date').equals(d).toArray(), [d]);

  useEffect(() => {
    if (!profile) return;
    (async () => {
      const [foods, { labels }] = await Promise.all([loadFoods(), loadLabels()]);
      const byId = new Map(labels.map((l) => [l.id, l]));
      const byCode = new Map(foods.map((f) => [f.code, f]));
      setBuilt([...MEAL_IDEAS, ...LINKED_RECIPES].map((idea) => {
        const items = idea.items.flatMap(([id, grams]) => {
          const l = byId.get(id); const f = l && byCode.get(l.code);
          return l && f ? [makeItem(f, { mode: l.mode, grams }, profile.plateCm, l)] : [];
        });
        return { idea, items, n: add(...items.map((i) => i.n)) };
      }));
    })();
  }, [profile]);

  if (!t || !meals || !exercise) return null;
  const left = Math.round(t.kcal - (dayTotals(meals).kcal ?? 0) + exercise.reduce((s, e) => s + e.kcal, 0));
  const gaps = g?.gaps ?? [];
  const pool = built.filter((b) => b.idea.slot === slot && (!veg || b.idea.veg)
    && (source === 'all' || (source === 'ours' ? !b.idea.source : b.idea.source?.site === source)));
  const shown = rank(pool, focus, slot, left, gaps, t).slice(0, 8);
  const hint = FOCUSES.find((f) => f.id === focus)!.hint;

  async function log(b: Built) {
    await db.meals.add({ date: d, time: nowTime(), slot, items: b.items, createdAt: Date.now() });
    setLogged(b.idea.id);
    announceLogged();
  }

  return (
    <Screen title="Meal ideas" sub={slot === guessed ? GREETING[slot] : `Ideas for ${slot}`} back="/">
      <section className="night flex flex-col gap-2.5 p-3.5 shadow-comic">
        <div className="flex items-baseline justify-between gap-2">
          <span className="text-sm text-soft">You have</span>
          <span><span className={`num text-3xl font-bold ${left < 0 ? 'text-coral' : 'text-neon'}`}>{fmt(Math.abs(left))}</span> <span className="text-sm text-soft">kcal {left < 0 ? 'over' : 'left today'}</span></span>
        </div>
        <div className="grid grid-cols-4 gap-1" role="group" aria-label="Which meal">
          {SLOTS.map((s) => (
            <button key={s} aria-pressed={slot === s} onClick={() => setSlot(s)}
              className={`min-h-10 rounded-full border-2 text-[13px] font-bold capitalize ${slot === s ? 'border-neon bg-neon text-ink' : 'border-night-line text-soft'}`}>{s}</button>
          ))}
        </div>
      </section>

      <Link to="/budget" className="card flex items-center gap-3 bg-mint p-3 no-underline">
        <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-night text-neon"><PiggyBank size={20} aria-hidden /></span>
        <span className="flex grow flex-col"><span className="font-display text-base font-bold">On a budget?</span><span className="text-[13px] font-semibold">Plan a cheap week of meals with a shopping list</span></span>
        <ChevronRight size={20} aria-hidden />
      </Link>

      <div className="-mx-[18px] flex gap-1.5 overflow-x-auto px-[18px] pb-1" role="group" aria-label="What to focus on">
        {FOCUSES.map((f) => (
          <button key={f.id} aria-pressed={focus === f.id} onClick={() => setFocus(f.id)}
            className={`btn min-h-10 shrink-0 px-3 text-[13px] whitespace-nowrap ${focus === f.id ? 'btn-dark' : ''}`}>{f.label}</button>
        ))}
      </div>
      <div className="flex flex-wrap gap-1" role="group" aria-label="Where ideas come from">
        {SOURCES.map((x) => (
          <button key={x.id} aria-pressed={source === x.id} onClick={() => setSource(x.id)}
            className={`min-h-9 rounded-full border-2 border-ink px-2.5 text-[12px] font-bold ${source === x.id ? 'bg-ink text-white' : 'bg-white'}`}>{x.label}</button>
        ))}
      </div>
      <div className="flex items-center justify-between gap-2">
        <span className="text-sm font-semibold text-muted">{focus === 'foryou' && gaps.length ? `Calories left + low on ${gaps.slice(0, 3).map((k) => NUTRIENT_INFO[k].label.toLowerCase()).join(', ')}` : hint}</span>
        <label className="flex shrink-0 items-center gap-1.5 text-sm font-bold">
          <input type="checkbox" checked={veg} onChange={(e) => setVeg(e.target.checked)} className="size-5 accent-[#1D4A2A]" /><Leaf size={16} aria-hidden />Veggie
        </label>
      </div>

      {built.length > 0 && shown.length === 0 && <p className="card m-0 p-3 text-sm">No {slot} ideas match this filter. Try another focus.</p>}

      {shown.map((b) => {
        const n = b.n; const kcal = n.kcal ?? 0;
        const rich = RADAR_KEYS.filter((k) => k !== 'protein' && (n[k] ?? 0) >= t[k] * 0.3);
        const fits = kcal <= left;
        const macroK = (n.protein ?? 0) * 4 + (n.carbs ?? 0) * 4 + (n.fat ?? 0) * 9 || 1;
        return (
          <article key={b.idea.id} className="card flex flex-col gap-2 p-3.5">
            <div className="flex items-start justify-between gap-2">
              <div className="flex flex-col gap-1">
                {b.idea.source && <span className={`self-start rounded-full px-2 py-0.5 text-[10px] font-extrabold tracking-wide uppercase ${b.idea.source.site === 'BBC Good Food' ? 'bg-coral text-ink' : 'bg-sky text-ink'}`}>{b.idea.source.site}</span>}
                <h3 className="m-0 font-display text-lg leading-tight">{b.idea.name}</h3>
              </div>
              <span className="shrink-0 text-right"><span className="num text-2xl font-bold">{fmt(kcal)}</span><span className="block text-[11px] font-semibold text-muted">kcal</span></span>
            </div>
            <div className="flex h-2.5 overflow-hidden rounded-full border-2 border-ink" aria-hidden>
              <span className="bg-violet" style={{ width: `${((n.protein ?? 0) * 4 / macroK) * 100}%` }} />
              <span className="bg-cyan" style={{ width: `${((n.carbs ?? 0) * 4 / macroK) * 100}%` }} />
              <span className="bg-neon" style={{ width: `${((n.fat ?? 0) * 9 / macroK) * 100}%` }} />
            </div>
            <span className="text-sm font-semibold">Protein {fmt(n.protein ?? 0)} g · Carbs {fmt(n.carbs ?? 0)} g · Fat {fmt(n.fat ?? 0)} g · Fibre {fmt(n.fibre ?? 0)} g</span>
            <span className="text-xs text-muted">{b.idea.source ? 'Our estimate for one serving, based on: ' : ''}{b.items.map((i) => `${i.name.toLowerCase()} ${i.grams} g`).join(' · ')}</span>
            <div className="flex flex-wrap gap-1">
              <span className={`rounded-full border-2 border-ink px-2 py-0.5 text-[11px] font-bold ${fits ? 'bg-mint' : 'bg-sun'}`}>{fits ? 'Fits your calories left' : `${fmt(kcal - Math.max(left, 0))} kcal over what's left`}</span>
              {rich.map((k) => <span key={k} className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${gaps.includes(k) ? 'bg-night text-neon' : 'bg-lilac'}`}>{NUTRIENT_INFO[k].label}{gaps.includes(k) ? ' ✓ gap' : ''}</span>)}
            </div>
            <div className="flex items-center justify-between gap-2 pt-1">
              {b.idea.source
                ? <a href={b.idea.source.url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-sm font-bold">Full recipe <ExternalLink size={14} aria-hidden /><span className="sr-only">(opens {b.idea.source.site} in a new tab)</span></a>
                : <a href={`https://www.bbcgoodfood.com/search?q=${encodeURIComponent(b.idea.search ?? b.idea.name)}`} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-sm font-bold">Recipes <ExternalLink size={14} aria-hidden /><span className="sr-only">(opens BBC Good Food in a new tab)</span></a>}
              {logged === b.idea.id
                ? <Link to="/" className="btn min-h-10 bg-mint px-3 text-sm no-underline"><Check size={16} aria-hidden />Logged · view day</Link>
                : <button className="btn btn-dark min-h-10 px-3 text-sm" onClick={() => log(b)}><Plus size={16} aria-hidden />I ate this ({slot})</button>}
            </div>
          </article>
        );
      })}
      <p className="m-0 text-xs text-muted">Nutrition is our own estimate from CoFID for the portions shown. NHS and BBC Good Food recipes are linked, not copied: their pages show their own nutrition per serving, which may differ. After cooking you can Snap your plate for a closer estimate.</p>
    </Screen>
  );
}
