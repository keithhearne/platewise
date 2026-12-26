import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useLiveQuery } from 'dexie-react-hooks';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { db } from '../lib/db';
import { useProfile } from '../lib/useProfile';
import { dayTotals, fmt, mealTotals } from '../lib/nutrition';
import { fmtLong, isoDate, today } from '../lib/dates';
import { MacroBar, Pill, Screen } from '../components/ui';

export default function CalendarPage() {
  const { t } = useProfile();
  const [month, setMonth] = useState(() => { const d = new Date(); return new Date(d.getFullYear(), d.getMonth(), 1); });
  const [selected, setSelected] = useState(today());
  const first = isoDate(month);
  const last = isoDate(new Date(month.getFullYear(), month.getMonth() + 1, 0));
  const meals = useLiveQuery(() => db.meals.where('date').between(first, last, true, true).toArray(), [first, last]) ?? [];
  const exercise = useLiveQuery(() => db.exercise.where('date').between(first, last, true, true).toArray(), [first, last]) ?? [];
  if (!t) return null;

  const daysIn = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate();
  const lead = (month.getDay() + 6) % 7; // weeks start on Monday
  const status = (d: string) => {
    const ms = meals.filter((m) => m.date === d);
    if (!ms.length) return 'none';
    const budget = t.kcal + exercise.filter((e) => e.date === d).reduce((s, e) => s + e.kcal, 0);
    const k = dayTotals(ms).kcal ?? 0;
    return k > budget * 1.05 ? 'over' : k < budget * 0.6 && d !== today() ? 'low' : 'ok';
  };
  const cells = [...Array(lead).fill(null), ...Array.from({ length: daysIn }, (_, i) => isoDate(new Date(month.getFullYear(), month.getMonth(), i + 1)))];
  const counts = cells.filter(Boolean).map((d) => status(d!));
  const onTarget = counts.filter((s) => s === 'ok').length;
  const loggedDays = counts.filter((s) => s !== 'none').length;

  const dayMeals = meals.filter((m) => m.date === selected).sort((a, b) => a.time.localeCompare(b.time));
  const dayTot = dayTotals(dayMeals);
  const budget = t.kcal + exercise.filter((e) => e.date === selected).reduce((s, e) => s + e.kcal, 0);
  const diff = (dayTot.kcal ?? 0) - budget;

  const style: Record<string, string> = {
    ok: 'bg-mint border-2 border-ink', over: 'bg-coral border-2 border-ink', low: 'bg-sun border-2 border-ink', none: 'bg-lilac border-[1.5px] border-dashed border-[#E3B9A4] text-muted',
  };

  return (
    <Screen title={month.toLocaleDateString(undefined, { month: 'long', year: 'numeric' })}
      right={loggedDays ? <Pill tone="mint">{onTarget} of {loggedDays} on target</Pill> : undefined}>
      <section className="card flex flex-col gap-2 p-3.5 shadow-comic">
        <div className="flex items-center justify-between">
          <button className="btn size-10 p-0" aria-label="Previous month" onClick={() => setMonth(new Date(month.getFullYear(), month.getMonth() - 1, 1))}><ChevronLeft size={18} aria-hidden /></button>
          <span className="text-sm font-bold">Tap a day to see it</span>
          <button className="btn size-10 p-0" aria-label="Next month" onClick={() => setMonth(new Date(month.getFullYear(), month.getMonth() + 1, 1))}><ChevronRight size={18} aria-hidden /></button>
        </div>
        <div className="grid grid-cols-7 gap-1.5 text-center text-xs font-bold text-muted" aria-hidden>
          {['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'].map((d) => <span key={d}>{d}</span>)}
        </div>
        <div className="grid grid-cols-7 gap-1.5">
          {cells.map((d, i) => d ? (
            <button key={d} onClick={() => setSelected(d)} aria-pressed={selected === d}
              aria-label={`${fmtLong(d)}: ${{ ok: 'on target', over: 'over target', low: 'well under target', none: 'nothing logged' }[status(d)]}`}
              className={`num flex aspect-square items-center justify-center rounded-[10px] text-[13px] font-bold ${selected === d ? 'border-2 border-ink bg-night text-neon' : style[status(d)]} ${d === today() ? 'underline decoration-2 underline-offset-2' : ''}`}>
              {Number(d.slice(8))}
            </button>
          ) : <span key={`b${i}`} />)}
        </div>
        <div className="flex flex-wrap gap-3 text-xs font-semibold">
          {[['bg-mint', 'On target'], ['bg-coral', 'Over'], ['bg-sun', 'Well under']].map(([c, l]) => (
            <span key={l} className="flex items-center gap-1.5"><span className={`size-3 rounded border-[1.5px] border-ink ${c}`} />{l}</span>
          ))}
        </div>
      </section>

      <section className="night flex flex-col gap-2.5 p-4" aria-label="Selected day">
        <div className="flex items-end justify-between">
          <div className="flex flex-col">
            <span className="text-xs text-soft">{fmtLong(selected)}</span>
            <span className={`num text-[40px] leading-none font-bold tracking-tight ${diff > budget * 0.05 ? 'text-[#FF8FA0]' : 'text-neon'}`}>{fmt(dayTot.kcal ?? 0)}</span>
          </div>
          <span className="text-[13px] text-soft">kcal · {dayMeals.length ? (diff > 0 ? `${fmt(diff)} over` : `${fmt(-diff)} under`) : 'nothing logged'}</span>
        </div>
        {dayMeals.length > 0 && <MacroBar p={dayTot.protein ?? 0} c={dayTot.carbs ?? 0} f={dayTot.fat ?? 0} total={Math.max(budget, dayTot.kcal ?? 0)} />}
        <ul className="m-0 flex list-none flex-col gap-1.5 p-0 text-sm">
          {dayMeals.map((m) => (
            <li key={m.id} className="flex justify-between gap-2"><span className="line-clamp-1">{m.items.map((i) => i.name).join(', ')}</span><span className="num font-bold">{fmt(mealTotals(m).kcal)}</span></li>
          ))}
        </ul>
        <Link to={selected === today() ? '/' : `/day/${selected}`} className="btn mt-1 self-start border-neon bg-transparent text-neon">Open day</Link>
      </section>
    </Screen>
  );
}
