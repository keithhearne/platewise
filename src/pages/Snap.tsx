import { announceLogged } from '../lib/quotes';
import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Camera, ImagePlus, Minus, Plus, Search, X, LoaderCircle, TriangleAlert } from 'lucide-react';
import { db } from '../lib/db';
import { useProfile } from '../lib/useProfile';
import { foodByCode, guessLabel, loadFoods, loadLabels, makeItem, searchFoods } from '../lib/foods';
import { BOWL_ML, HEIGHTS, defaultPortion, describePortion } from '../lib/portion';
import { recognise, warmUp } from '../lib/recognise';
import { shrinkImage } from '../lib/image';
import { add, fmt } from '../lib/nutrition';
import { nowTime, slotForNow, today } from '../lib/dates';
import { useObjectUrl } from '../lib/useObjectUrl';
import type { Food, Label, MealItem, Portion, Slot } from '../lib/types';
import PlateChart, { ITEM_COLORS } from '../components/PlateChart';
import { Screen } from '../components/ui';

interface Draft { key: number; food: Food; label?: Label; portion: Portion }
interface Suggestion { label: Label; score: number }

let keySeq = 0;

function PortionEditor({ d, onChange }: { d: Draft; onChange: (p: Portion) => void }) {
  const p = d.portion;
  const seg = (on: boolean) => `btn min-h-10 flex-1 rounded-xl px-1 text-[13px] ${on ? 'btn-dark !shadow-none' : ''}`;
  if (p.grams != null) {
    return (
      <div className="flex items-center gap-2">
        <label className="flex grow items-center gap-2 text-sm font-bold">Grams
          <input className="card h-10 w-24 rounded-xl px-2 text-base" type="number" inputMode="numeric" value={Math.round(p.grams)}
            onChange={(e) => onChange({ ...p, grams: Math.max(0, Number(e.target.value)) })} />
        </label>
        <button className="text-sm font-bold underline" onClick={() => onChange({ ...p, grams: undefined })}>Use estimate</button>
      </div>
    );
  }
  return (
    <div className="flex flex-col gap-2">
      {p.mode === 'plate' && (<>
        <label className="flex flex-col gap-0.5 text-xs font-semibold text-muted">
          Covers {Math.round((p.coverage ?? 0) * 100)}% of the plate
          <input type="range" min={5} max={100} step={5} value={Math.round((p.coverage ?? 0) * 100)} onChange={(e) => onChange({ ...p, coverage: Number(e.target.value) / 100 })} />
        </label>
        <div className="flex gap-1.5" role="group" aria-label="How high it is piled">
          {HEIGHTS.map((h) => <button key={h.cm} className={seg(p.height === h.cm)} aria-pressed={p.height === h.cm} onClick={() => onChange({ ...p, height: h.cm })}>{h.label}</button>)}
        </div>
      </>)}
      {p.mode === 'bowl' && (<>
        <div className="flex gap-1.5" role="group" aria-label="Bowl size">
          {(Object.keys(BOWL_ML) as (keyof typeof BOWL_ML)[]).map((b) => (
            <button key={b} className={`${seg(p.bowl === b)} capitalize`} aria-pressed={p.bowl === b} onClick={() => onChange({ ...p, bowl: b })}>{b} · {BOWL_ML[b]} ml</button>
          ))}
        </div>
        <label className="flex flex-col gap-0.5 text-xs font-semibold text-muted">
          {Math.round((p.fill ?? 0) * 100)}% full
          <input type="range" min={10} max={100} step={5} value={Math.round((p.fill ?? 0) * 100)} onChange={(e) => onChange({ ...p, fill: Number(e.target.value) / 100 })} />
        </label>
      </>)}
      {p.mode === 'count' && (
        <div className="flex items-center gap-3">
          <button className="btn size-11 p-0" aria-label="One less" onClick={() => onChange({ ...p, count: Math.max(0.5, (p.count ?? 1) - 0.5) })}><Minus size={18} aria-hidden /></button>
          <span className="num min-w-10 text-center text-xl font-bold">{p.count}</span>
          <button className="btn size-11 p-0" aria-label="One more" onClick={() => onChange({ ...p, count: (p.count ?? 1) + 0.5 })}><Plus size={18} aria-hidden /></button>
          <span className="text-sm font-semibold text-muted">× {d.label?.unit ?? 'portion'} ({d.label?.g ?? 100} g)</span>
        </div>
      )}
      {p.mode === 'glass' && (
        <div className="flex flex-wrap gap-1.5" role="group" aria-label="Amount">
          {[150, 200, 250, 330, 500, 568].map((ml) => <button key={ml} className={seg(p.ml === ml)} aria-pressed={p.ml === ml} onClick={() => onChange({ ...p, ml })}>{ml === 568 ? 'Pint' : `${ml} ml`}</button>)}
        </div>
      )}
      <button className="self-start text-xs font-bold underline" onClick={() => onChange({ ...p, grams: 100 })}>I know the weight</button>
    </div>
  );
}

export default function Snap() {
  const nav = useNavigate();
  const [params] = useSearchParams();
  const date = params.get('date') ?? today();
  const { profile } = useProfile();
  const plateCm = profile?.plateCm ?? 27;

  const camRef = useRef<HTMLInputElement>(null);
  const galRef = useRef<HTMLInputElement>(null);
  const [photo, setPhoto] = useState<Blob>();
  const photoUrl = useObjectUrl(photo);
  const [busy, setBusy] = useState<string>('');
  const [error, setError] = useState('');
  const [nonFood, setNonFood] = useState(false);
  const [suggestions, setSuggestions] = useState<Suggestion[]>([]);
  const [drafts, setDrafts] = useState<Draft[]>([]);
  const [openKey, setOpenKey] = useState<number | null>(null);
  const [slot, setSlot] = useState<Slot>(date === today() ? (slotForNow() as Slot) : 'lunch');
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<{ food: Food; label?: Label }[]>([]);
  const [showSearch, setShowSearch] = useState(false);

  // Start loading the model in the background as soon as this screen opens.
  useEffect(() => { warmUp().catch(() => {}); loadFoods(); }, []);

  useEffect(() => {
    if (!query.trim()) { setResults([]); return; }
    let live = true;
    (async () => {
      const { labels } = await loadLabels();
      const q = query.toLowerCase();
      const fromLabels = labels.filter((l) => l.name.toLowerCase().includes(q)).slice(0, 5);
      const labelFoods = await Promise.all(fromLabels.map(async (l) => ({ food: (await foodByCode(l.code))!, label: l })));
      const foods = (await searchFoods(query)).filter((f) => !fromLabels.some((l) => l.code === f.code)).map((food) => ({ food }));
      if (live) setResults([...labelFoods, ...foods].slice(0, 25));
    })();
    return () => { live = false; };
  }, [query]);

  async function addLabel(label: Label) {
    const food = await foodByCode(label.code);
    if (!food) return;
    setDrafts((list) => {
      if (list.some((d) => d.label?.id === label.id)) return list;
      return [...list, { key: ++keySeq, food, label, portion: defaultPortion(label, food.group, plateCm) }];
    });
  }
  const addFood = (food: Food, label?: Label) => {
    if (label) return addLabel(label);
    setDrafts((list) => [...list, { key: ++keySeq, food, portion: defaultPortion({ id: '', name: food.name, prompt: '', code: food.code, mode: 'plate', h: 2, density: guessLabel(food).density }, food.group, plateCm) }]);
  };
  const removeDraft = (key: number) => setDrafts((list) => list.filter((d) => d.key !== key));

  async function onFile(file?: File) {
    if (!file) return;
    setError(''); setNonFood(false); setDrafts([]); setSuggestions([]);
    try {
      setBusy('Reading photo…');
      const img = await shrinkImage(file);
      setPhoto(img);
      setBusy('Recognising food on your phone…');
      const [{ ranked, nonFood: nf }, { labels }] = await Promise.all([recognise(img), loadLabels()]);
      const byId = new Map(labels.map((l) => [l.id, l]));
      const sug = ranked.map((r) => ({ label: byId.get(r.id)!, score: r.score })).filter((s) => s.label);
      setSuggestions(sug);
      setNonFood(nf > 0.5);
      const top = sug[0]?.score ?? 0;
      // Pre-select the top guess plus close runners-up (drinks only when they're the top guess).
      const pick = sug.filter((s, i) => i === 0 || (s.score >= top * 0.35 && s.score >= 0.06 && s.label.mode !== 'glass')).slice(0, 4);
      if (nf <= 0.5) {
        const foods = await Promise.all(pick.map(async (s) => ({ food: (await foodByCode(s.label.code))!, label: s.label })));
        setDrafts(foods.filter((f) => f.food).map((f) => ({ key: ++keySeq, food: f.food, label: f.label, portion: defaultPortion(f.label, f.food.group, plateCm) })));
      }
    } catch (e) {
      setError(`Recognition didn't work (${(e as Error).message}). You can still search for foods below.`);
      setShowSearch(true);
    } finally { setBusy(''); }
  }

  const items: MealItem[] = useMemo(() => drafts.map((d) => makeItem(d.food, d.portion, plateCm, d.label)), [drafts, plateCm]);
  const total = add(...items.map((i) => i.n));
  const grams = items.reduce((s, i) => s + i.grams, 0);
  const plateParts = drafts.map((d, i) => ({ d, color: ITEM_COLORS[i % ITEM_COLORS.length] }))
    .filter(({ d }) => d.portion.mode === 'plate' && d.portion.grams == null)
    .map(({ d, color }) => ({ share: d.portion.coverage ?? 0, color, name: d.label?.name ?? d.food.name }));
  const coverage = plateParts.reduce((s, p) => s + p.share, 0);

  async function save() {
    if (!items.length) return;
    await db.meals.add({ date, time: date === today() ? nowTime() : '12:00', slot, photo, items, createdAt: Date.now() });
    announceLogged();
    nav(date === today() ? '/' : `/day/${date}`);
  }

  return (
    <Screen title={photo ? 'Your plate' : 'Snap a meal'} back={date === today() ? '/' : `/day/${date}`}
      right={<span className="card rounded-full px-2.5 py-1 text-xs font-bold">{plateCm} cm plate</span>}>
      <input ref={camRef} type="file" accept="image/*" capture="environment" hidden onChange={(e) => onFile(e.target.files?.[0])} />
      <input ref={galRef} type="file" accept="image/*" hidden onChange={(e) => onFile(e.target.files?.[0])} />

      {!photo && (
        <div className="grid grid-cols-2 gap-2.5">
          <button className="btn btn-dark h-28 flex-col rounded-3xl font-display text-lg" onClick={() => camRef.current?.click()}><Camera size={28} aria-hidden />Take photo</button>
          <button className="btn h-28 flex-col rounded-3xl font-display text-lg" onClick={() => galRef.current?.click()}><ImagePlus size={28} aria-hidden />From gallery</button>
          <p className="col-span-2 m-0 text-sm text-muted">Tip: shoot from straight above with the whole plate in view. Everything is analysed on this phone.</p>
        </div>
      )}

      {photoUrl && (
        <div className="relative h-44 overflow-hidden rounded-3xl border-2 border-ink">
          <img src={photoUrl} alt="Your meal" className="size-full object-cover" />
          <span className="absolute top-3 left-3 rounded-full bg-night px-2.5 py-1 text-xs font-bold text-neon">
            {busy ? 'Analysing…' : `${drafts.length} food${drafts.length === 1 ? '' : 's'} · on-device`}
          </span>
          <button className="btn absolute right-3 bottom-3 min-h-10 text-sm" onClick={() => camRef.current?.click()}>Retake</button>
        </div>
      )}

      {busy && <p role="status" className="card m-0 flex items-center gap-2 p-3 font-bold"><LoaderCircle className="animate-spin" size={18} aria-hidden />{busy}</p>}
      {error && <p role="alert" className="card m-0 bg-sun p-3 text-sm font-semibold">{error}</p>}
      {nonFood && !busy && (
        <p role="alert" className="card m-0 flex gap-2 bg-sun p-3 text-sm font-semibold"><TriangleAlert size={18} aria-hidden className="shrink-0" />This doesn't look like food to me. Pick from the guesses below or search.</p>
      )}

      {suggestions.length > 0 && !busy && (
        <section aria-label="What the camera thinks it sees" className="flex flex-col gap-1.5">
          <span className="text-xs font-bold text-muted">Best guesses: tap to add or remove</span>
          <div className="flex flex-wrap gap-1.5">
            {suggestions.slice(0, 8).map((s) => {
              const on = drafts.some((d) => d.label?.id === s.label.id);
              return (
                <button key={s.label.id} aria-pressed={on}
                  onClick={() => on ? removeDraft(drafts.find((d) => d.label?.id === s.label.id)!.key) : addLabel(s.label)}
                  className={`rounded-full border-2 border-ink px-3 py-1.5 text-sm font-bold ${on ? 'bg-night text-neon' : 'bg-white'}`}>
                  {s.label.name}
                </button>
              );
            })}
          </div>
        </section>
      )}

      {drafts.length > 0 && (
        <section className="night flex items-center gap-3.5 p-3.5 shadow-comic" aria-label="Meal estimate">
          <PlateChart parts={plateParts} />
          <div className="flex grow flex-col gap-1">
            <span className="text-xs text-soft">Estimated meal</span>
            <span className="num text-[44px] leading-none font-bold tracking-tight text-neon">{fmt(total.kcal)}</span>
            <span className="text-[13px] text-soft">kcal · {fmt(grams)} g food</span>
            <span className="text-xs text-soft">P {fmt(total.protein)}g · C {fmt(total.carbs)}g · F {fmt(total.fat)}g</span>
            {coverage > 1.001 && <span className="text-xs font-bold text-coral">Shares add up to more than one plate</span>}
          </div>
        </section>
      )}

      <ul className="m-0 flex list-none flex-col gap-2 p-0">
        {drafts.map((d, i) => {
          const item = items[i];
          const open = openKey === d.key || drafts.length === 1;
          return (
            <li key={d.key} className="card flex flex-col gap-2.5 px-3.5 py-3">
              <div className="flex items-center gap-2.5">
                <span className="size-3.5 shrink-0 rounded border-2 border-ink" style={{ background: ITEM_COLORS[i % ITEM_COLORS.length] }} />
                <button className="flex grow flex-col text-left" onClick={() => setOpenKey(open ? null : d.key)} aria-expanded={open}>
                  <span className="text-[15px] font-bold">{d.label?.name ?? d.food.name}</span>
                  <span className="text-xs text-muted">{describePortion(d.portion, d.label)}</span>
                </button>
                <span className="num text-[15px] font-bold whitespace-nowrap">{item.grams} g · {fmt(item.n.kcal)}</span>
                <button aria-label={`Remove ${d.label?.name ?? d.food.name}`} className="flex size-9 items-center justify-center" onClick={() => removeDraft(d.key)}><X size={18} aria-hidden /></button>
              </div>
              {open && <PortionEditor d={d} onChange={(portion) => setDrafts((list) => list.map((x) => (x.key === d.key ? { ...x, portion } : x)))} />}
              {open && <span className="text-[11px] text-muted">CoFID: {d.food.name}</span>}
            </li>
          );
        })}
      </ul>

      {(photo || showSearch || !drafts.length) && (
        showSearch ? (
          <section className="card flex flex-col gap-2 p-3">
            <label className="flex items-center gap-2 rounded-xl border-2 border-ink px-2">
              <Search size={18} aria-hidden /><span className="sr-only">Search foods</span>
              <input autoFocus className="h-11 grow bg-transparent outline-none" placeholder="Search 2,800 foods, e.g. porridge" value={query} onChange={(e) => setQuery(e.target.value)} />
            </label>
            <ul className="m-0 flex max-h-72 list-none flex-col overflow-y-auto p-0">
              {results.map(({ food, label }) => (
                <li key={food.code + (label?.id ?? '')}>
                  <button className="flex w-full justify-between gap-2 border-b border-lilac py-2 text-left text-sm" onClick={() => { addFood(food, label); setQuery(''); }}>
                    <span className="font-semibold">{label?.name ?? food.name}</span>
                    <span className="num whitespace-nowrap text-muted">{fmt(food.n.kcal)} kcal/100g</span>
                  </button>
                </li>
              ))}
            </ul>
          </section>
        ) : (
          <button className="btn" onClick={() => setShowSearch(true)}><Plus size={18} aria-hidden />Add a food by search</button>
        )
      )}

      {drafts.length > 0 && (<>
        <div className="flex gap-1.5" role="group" aria-label="Meal">
          {(['breakfast', 'lunch', 'snack', 'dinner'] as Slot[]).map((s) => (
            <button key={s} aria-pressed={slot === s} onClick={() => setSlot(s)}
              className={`btn min-h-10 flex-1 px-1 text-[13px] capitalize ${slot === s ? 'btn-dark !shadow-none' : ''}`}>{s}</button>
          ))}
        </div>
        <button className="btn btn-dark h-14 font-display text-lg" onClick={save}>Log to {slot}</button>
        <p className="m-0 text-xs text-muted">Estimates from the plate method (area × height × typical density) and CoFID values. Weighing gives the most accurate result.</p>
      </>)}
    </Screen>
  );
}
