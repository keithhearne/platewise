import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useLiveQuery } from 'dexie-react-hooks';
import { ChefHat, ChevronRight, Flame, Plus, Trash2 } from 'lucide-react';
import { db } from '../lib/db';
import { useProfile } from '../lib/useProfile';
import { dayTotals, fmt, mealTotals } from '../lib/nutrition';
import { addDays, fmtLong, today } from '../lib/dates';
import { useObjectUrl } from '../lib/useObjectUrl';
import type { Meal, Slot } from '../lib/types';
import { guessSlot } from '../lib/mealIdeas';
import { BrainBell } from '../components/BrainBoost';
import { Legend, MacroBar, Pill, Screen } from '../components/ui';

const SLOTS: Slot[] = ['breakfast', 'lunch', 'snack', 'dinner'];
const SLOT_TINT: Record<Slot, string> = { breakfast: 'bg-sun', lunch: 'bg-mint', snack: 'bg-sky', dinner: 'bg-coral' };

function streakFrom(dates: Set<string>, end: string) {
  let n = 0; let d = dates.has(end) ? end : addDays(end, -1);
  while (dates.has(d)) { n++; d = addDays(d, -1); }
  return n;
}

function MealRow({ meal }: { meal: Meal }) {
  const [open, setOpen] = useState(false);
  const url = useObjectUrl(meal.photo);
  const tot = mealTotals(meal);
  return (
    <li className="card overflow-hidden">
      <button className="flex w-full items-center gap-3 p-2 pr-3 text-left" onClick={() => setOpen(!open)} aria-expanded={open}>
        {url ? <img src={url} alt="" className="size-11 shrink-0 rounded-xl border-2 border-ink object-cover" />
          : <span className={`size-11 shrink-0 rounded-xl border-2 border-ink ${SLOT_TINT[meal.slot]}`} />}
        <span className="flex grow flex-col">
          <span className="text-xs font-semibold text-muted capitalize">{meal.slot} · {meal.time}</span>
          <span className="line-clamp-1 text-[15px] font-bold">{meal.items.map((i) => i.name).join(', ')}</span>
        </span>
        <span className="num text-base font-bold">{fmt(tot.kcal)}</span>
      </button>
      {open && (
        <div className="flex flex-col gap-1 border-t-2 border-ink bg-lilac px-3 py-2 text-sm">
          {meal.items.map((i, k) => (
            <div key={k} className="flex justify-between gap-2"><span>{i.name} <span className="text-muted">· {i.grams} g</span></span><span className="num font-bold">{fmt(i.n.kcal)}</span></div>
          ))}
          <div className="flex items-center justify-between pt-1 text-xs text-muted">
            <span>P {fmt(tot.protein)}g · C {fmt(tot.carbs)}g · F {fmt(tot.fat)}g · Fibre {fmt(tot.fibre)}g</span>
            <button className="btn min-h-9 px-3 text-xs" onClick={() => meal.id && confirm('Delete this meal?') && db.meals.delete(meal.id)}>
              <Trash2 size={14} aria-hidden />Delete
            </button>
          </div>
        </div>
      )}
    </li>
  );
}

export default function Today() {
  const { date = today() } = useParams();
  const { t } = useProfile();
  const meals = useLiveQuery(() => db.meals.where('date').equals(date).sortBy('time'), [date]) ?? [];
  const exercise = useLiveQuery(() => db.exercise.where('date').equals(date).toArray(), [date]) ?? [];
  const loggedDates = useLiveQuery(async () => new Set((await db.meals.orderBy('date').uniqueKeys()) as string[]), []);
  const [exOpen, setExOpen] = useState(false);
  const [exKcal, setExKcal] = useState('');
  const [exNote, setExNote] = useState('');
  if (!t) return null;

  const tot = dayTotals(meals);
  const eaten = tot.kcal ?? 0;
  const burned = exercise.reduce((s, e) => s + e.kcal, 0);
  const left = t.kcal - eaten + burned;
  const isToday = date === today();
  const streak = loggedDates ? streakFrom(loggedDates, today()) : 0;

  return (
    <Screen title={isToday ? 'Today' : fmtLong(date)} sub={isToday ? fmtLong(date) : 'Day view'} back={isToday ? undefined : '/calendar'}
      right={<span className="flex items-center gap-2">{streak > 1 && <Pill tone="sun">{streak}-day streak</Pill>}{isToday && <BrainBell />}</span>}>
      <section className="night flex flex-col gap-3 p-[18px] shadow-comic" aria-label="Calories">
        <div className="flex items-end justify-between">
          <div className="flex flex-col">
            <span className={`num text-[64px] leading-[0.95] font-bold tracking-tighter ${left < 0 ? 'text-coral' : 'text-neon'}`}>{fmt(Math.abs(left))}</span>
            <span className="text-sm text-soft">kcal {left < 0 ? 'over' : 'left'} of {fmt(t.kcal)}</span>
          </div>
          <div className="flex flex-col items-end gap-0.5 text-[13px] text-soft">
            <span><span className="num font-bold text-white">{fmt(eaten)}</span> eaten</span>
            <span><span className="num font-bold text-white">{fmt(burned)}</span> burned</span>
          </div>
        </div>
        <MacroBar p={tot.protein ?? 0} c={tot.carbs ?? 0} f={tot.fat ?? 0} total={Math.max(t.kcal, eaten)} />
        <Legend />
      </section>

      <div className="grid grid-cols-3 gap-2.5">
        {([['Protein', 'protein', '#E0306A', '#FFE0EA'], ['Carbs', 'carbs', '#E8691C', '#FFE6D3'], ['Fat', 'fat', '#D99000', '#FFF0CC']] as const).map(([l, k, c, bg]) => (
          <div key={k} className="card flex flex-col gap-1 p-3">
            <span className="text-xs font-bold">{l}</span>
            <span className="num text-[22px] font-bold">{fmt(tot[k] ?? 0)}g</span>
            <div className="h-1.5 rounded-full" style={{ background: bg }}>
              <div className="h-1.5 rounded-full" style={{ background: c, width: `${Math.min(100, ((tot[k] ?? 0) / t[k]) * 100)}%` }} />
            </div>
            <span className="text-[11px] font-semibold text-muted">of {t[k]}g</span>
          </div>
        ))}
      </div>

      {isToday && (
        <Link to="/ideas" className="card flex items-center gap-3 bg-sun p-3 no-underline">
          <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-night text-neon"><ChefHat size={22} aria-hidden /></span>
          <span className="flex grow flex-col"><span className="font-display text-base font-bold">What should I eat for {guessSlot()}?</span><span className="text-xs font-semibold">Ideas that fit what you have left today</span></span>
          <ChevronRight size={20} aria-hidden />
        </Link>
      )}
      <div className="flex items-baseline justify-between">
        <h2 className="m-0 font-display text-xl">Meals</h2>
        <Link to={`/snap?date=${date}`} className="text-sm font-bold">+ Add without photo</Link>
      </div>
      {meals.length === 0 ? (
        <Link to={`/snap?date=${date}`} className="card flex items-center gap-3 border-dashed p-4 font-bold no-underline">
          <Plus aria-hidden /> Snap your first meal {isToday ? 'today' : 'for this day'}
        </Link>
      ) : (
        <ul className="m-0 flex list-none flex-col gap-2 p-0">
          {SLOTS.flatMap((s) => meals.filter((m) => m.slot === s)).map((m) => <MealRow key={m.id} meal={m} />)}
        </ul>
      )}

      <div className="flex items-baseline justify-between">
        <h2 className="m-0 font-display text-xl">Exercise</h2>
        <button className="text-sm font-bold underline" onClick={() => setExOpen(!exOpen)} aria-expanded={exOpen}>+ Add</button>
      </div>
      {exOpen && (
        <form className="card flex flex-col gap-2 p-3" onSubmit={async (e) => {
          e.preventDefault(); const k = Number(exKcal); if (!(k > 0)) return;
          await db.exercise.add({ date, kcal: Math.round(k), note: exNote.trim() || 'Workout' });
          setExKcal(''); setExNote(''); setExOpen(false);
        }}>
          <div className="flex gap-2">
            <label className="flex grow flex-col text-xs font-bold">What<input className="card h-11 rounded-xl px-2 text-base" value={exNote} onChange={(e) => setExNote(e.target.value)} placeholder="e.g. 5 km run" /></label>
            <label className="flex w-28 flex-col text-xs font-bold">Active kcal<input className="card h-11 rounded-xl px-2 text-base" type="number" inputMode="numeric" value={exKcal} onChange={(e) => setExKcal(e.target.value)} /></label>
          </div>
          <button className="btn btn-dark">Save workout</button>
        </form>
      )}
      {exercise.map((e) => (
        <div key={e.id} className="card flex items-center gap-3 p-3">
          <Flame size={20} aria-hidden /><span className="grow font-bold">{e.note}</span>
          <span className="num font-bold">{e.kcal}</span>
          <button aria-label={`Delete ${e.note}`} className="flex size-9 items-center justify-center" onClick={() => e.id && db.exercise.delete(e.id)}><Trash2 size={16} aria-hidden /></button>
        </div>
      ))}
    </Screen>
  );
}
