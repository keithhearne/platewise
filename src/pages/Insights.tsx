import { useEffect, useMemo, useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { Bar, BarChart, Cell, Line, LineChart, PolarAngleAxis, PolarGrid, PolarRadiusAxis, Radar, RadarChart, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { db } from '../lib/db';
import { useProfile } from '../lib/useProfile';
import { add, dayTotals, fmt, NUTRIENT_INFO, RADAR_KEYS, scale } from '../lib/nutrition';
import { fmtShortDay, lastNDays, parseIso, today } from '../lib/dates';
import { foodByCode, loadLabels } from '../lib/foods';
import { defaultPortion, gramsFor } from '../lib/portion';
import type { Food, Label, NutrientKey, Nutrients } from '../lib/types';
import { Link } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';
import { Screen } from '../components/ui';

// Foods we don't suggest as a fix for a nutrient gap (treats, processed or very salty).
const NO_SUGGEST = new Set(['pizza', 'burger', 'kebab', 'black_pudding', 'chips', 'fish_chips', 'crisps', 'sausage', 'bacon', 'chicken_nuggets',
  'doughnut', 'cake', 'chocolate_cake', 'cookie', 'biscuits', 'muffin', 'cheesecake', 'ice_cream', 'chocolate', 'croissant', 'cornflakes',
  'mac_cheese', 'lasagne', 'carbonara', 'fried_rice', 'ham', 'beer', 'wine_red', 'wine_white', 'cola', 'popcorn', 'tortilla_wrap', 'sandwich', 'quiche']);

const SHORT: Partial<Record<NutrientKey, string>> = { vitD: 'Vit D', vitC: 'Vit C', vitB12: 'B12', magnesium: 'Magnes.', calcium: 'Calcium' };

interface Tip { key: NutrientKey; pct: number; foods: { name: string; amount: string; pct: number }[] }

/** For each low nutrient, the recognisable foods that give the most in a typical portion (skipping very sugary or fatty ones). */
async function buildTips(avg: Nutrients, t: Record<NutrientKey, number>, plateCm: number): Promise<Tip[]> {
  const low = RADAR_KEYS.map((k) => ({ k, pct: ((avg[k] ?? 0) / t[k]) * 100 })).filter((x) => x.pct < 70).sort((a, b) => a.pct - b.pct).slice(0, 3);
  if (!low.length) return [];
  const { labels } = await loadLabels();
  const pool: { l: Label; f: Food; n: Nutrients }[] = [];
  for (const l of labels) {
    const f = await foodByCode(l.code); if (!f || l.mode === 'glass' && l.id !== 'milk' && l.id !== 'orange_juice') continue;
    const g = gramsFor(defaultPortion(l, f.group, plateCm), l, plateCm, f.sg);
    const n = scale(f.n, g);
    if (NO_SUGGEST.has(l.id) || (n.sugars ?? 0) > 20 || (n.satfat ?? 0) > 8 || (n.salt ?? 0) > 2) continue;
    pool.push({ l, f, n });
  }
  return low.map(({ k, pct }) => ({
    key: k, pct,
    foods: pool.filter((p) => (p.n[k] ?? 0) > 0).sort((a, b) => (b.n[k] ?? 0) - (a.n[k] ?? 0)).slice(0, 3).map((p) => ({
      name: p.l.name, amount: fmt(p.n[k], NUTRIENT_INFO[k].unit), pct: Math.round(((p.n[k] ?? 0) / t[k]) * 100),
    })),
  }));
}

export default function Insights() {
  const { profile, t } = useProfile();
  const [range, setRange] = useState<7 | 30>(7);
  const days = useMemo(() => lastNDays(range), [range]);
  const meals = useLiveQuery(() => db.meals.where('date').between(days[0], days[days.length - 1], true, true).toArray(), [days]) ?? [];
  const weights = useLiveQuery(() => db.weights.orderBy('date').toArray(), []) ?? [];
  const [wInput, setWInput] = useState('');
  const [tips, setTips] = useState<Tip[]>([]);

  const perDay = days.map((d) => ({ d, n: dayTotals(meals.filter((m) => m.date === d)), logged: meals.some((m) => m.date === d) }));
  // Averages use finished days; today only counts if it's the only day logged so far.
  const finished = perDay.filter((x) => x.logged && x.d !== today());
  const logged = finished.length ? finished : perDay.filter((x) => x.logged);
  const sum = add(...logged.map((x) => x.n));
  const avg: Nutrients = {};
  for (const k in sum) avg[k as NutrientKey] = (sum[k as NutrientKey] ?? 0) / Math.max(1, logged.length);

  const avgKey = JSON.stringify(avg);
  useEffect(() => {
    if (!t || !profile || logged.length < 1) { setTips([]); return; }
    buildTips(avg, t, profile.plateCm).then(setTips);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [avgKey, t?.kcal]);

  if (!t || !profile) return null;

  const radar = RADAR_KEYS.map((k) => ({ k, name: SHORT[k] ?? NUTRIENT_INFO[k].label, pct: Math.min(150, Math.round(((avg[k] ?? 0) / t[k]) * 100)) }));
  const bars = perDay.map((x) => ({ day: range === 7 ? fmtShortDay(x.d) : String(parseIso(x.d).getDate()), kcal: Math.round(x.n.kcal ?? 0), isToday: x.d === today() }));
  const wData = weights.slice(-60).map((w) => ({ date: w.date.slice(5), kg: w.kg }));
  const start = weights[0]?.kg ?? profile.weightKg;
  const current = weights[weights.length - 1]?.kg ?? profile.weightKg;
  const goalDelta = profile.targetWeightKg ? profile.targetWeightKg - start : 0;
  const progress = goalDelta ? Math.max(0, Math.min(1, (current - start) / goalDelta)) : 0;

  return (
    <Screen title="Insights" right={
      <div className="flex overflow-hidden rounded-full border-2 border-ink bg-white" role="group" aria-label="Time range">
        {([7, 30] as const).map((r) => (
          <button key={r} aria-pressed={range === r} onClick={() => setRange(r)}
            className={`h-9 px-3 text-[13px] font-bold ${range === r ? 'bg-night text-neon' : ''}`}>{r === 7 ? 'Week' : 'Month'}</button>
        ))}
      </div>}>

      <section className="night flex flex-col p-3.5 shadow-comic">
        <h2 className="m-0 font-display text-lg">Nutrient balance</h2>
        <span className="text-xs text-soft">{logged.length ? `Average of ${logged.length} logged day${logged.length > 1 ? 's' : ''}${finished.length ? '' : ' (today so far)'} vs EU targets` : 'Log meals to see this'}</span>
        <div className="h-[240px]" role="img" aria-label={`Radar chart: ${radar.map((r) => `${r.name} ${r.pct}%`).join(', ')}`}>
          <ResponsiveContainer>
            <RadarChart data={radar} outerRadius="72%">
              <PolarGrid stroke="#3E7A4C" />
              <PolarAngleAxis dataKey="name" tick={({ x, y, payload, textAnchor, index }) => (
                <text x={x} y={y} textAnchor={textAnchor} fontSize={12} fontWeight={radar[index].pct < 70 ? 700 : 500} fill={radar[index].pct < 70 ? '#FFD166' : '#F2FAEC'}>{payload.value}</text>
              )} />
              <PolarRadiusAxis domain={[0, 120]} tick={false} axisLine={false} />
              <Radar dataKey={() => 100} stroke="#CDE5C6" strokeDasharray="4 4" fill="none" isAnimationActive={false} />
              <Radar dataKey="pct" stroke="#C4F25A" strokeWidth={2} fill="#C4F25A" fillOpacity={0.35} isAnimationActive={false} />
            </RadarChart>
          </ResponsiveContainer>
        </div>
        <span className="text-xs text-soft">Dashed ring = 100% of your daily target. Bold yellow labels are under 70%.</span>
      </section>

      {tips.length > 0 && (
        <section className="card flex flex-col gap-2.5 bg-mint p-3.5">
          <h2 className="m-0 text-xs font-extrabold tracking-wide">THIS {range === 7 ? 'WEEK' : 'MONTH'}&#39;S FOCUS</h2>
          {tips.map((tip) => (
            <div key={tip.key} className="flex flex-col gap-1">
              <span className="text-[15px] font-bold">{NUTRIENT_INFO[tip.key].label} is at {Math.round(tip.pct)}% of your target</span>
              <span className="text-sm">Try: {tip.foods.map((f) => `${f.name.toLowerCase()} (${f.amount}, ${f.pct}%)`).join(' · ')}</span>
            </div>
          ))}
          <span className="text-[11px] font-semibold">Amounts are for a typical portion. Not medical advice: talk to a GP or dietitian before taking supplements.</span>
        </section>
      )}

      <Link to="/targets" className="btn btn-dark h-auto justify-between rounded-[22px] px-4 py-3 text-left no-underline">
        <span className="flex flex-col">
          <span className="font-display text-lg">Meeting your targets</span>
          <span className="text-xs font-semibold text-soft">Supplements · make it at home · eat out nearby</span>
        </span>
        <ChevronRight size={22} aria-hidden />
      </Link>

      <div className="grid grid-cols-2 gap-2.5">
        <section className="night flex flex-col gap-1 p-3">
          <span className="text-xs text-soft">Weight</span>
          <span className="num text-2xl font-bold">{fmt(current)}<span className="text-[13px] text-soft"> kg</span></span>
          <div className="h-12" aria-hidden>
            <ResponsiveContainer><LineChart data={wData}><YAxis hide domain={['dataMin - 0.5', 'dataMax + 0.5']} /><Line dataKey="kg" stroke="#C4F25A" strokeWidth={2.5} dot={false} isAnimationActive={false} /></LineChart></ResponsiveContainer>
          </div>
          <span className="text-xs font-bold text-neon">{current - start <= 0 ? '−' : '+'}{fmt(Math.abs(current - start))} kg since start</span>
        </section>
        <section className="card flex flex-col gap-1 bg-sun p-3">
          <span className="text-xs font-bold capitalize">Goal: {profile.goal}{profile.targetWeightKg ? ` to ${profile.targetWeightKg} kg` : ''}</span>
          {profile.targetWeightKg ? (<>
            <span className="num text-2xl font-bold">{Math.round(progress * 100)}%</span>
            <div className="h-2.5 rounded-md border-2 border-ink bg-white"><div className="h-full rounded bg-ink" style={{ width: `${progress * 100}%` }} /></div>
            <span className="text-xs font-semibold">{fmt(Math.abs(profile.targetWeightKg - current))} kg to go</span>
          </>) : <span className="text-sm font-semibold">Set a target weight in your profile to track progress.</span>}
        </section>
      </div>
      <form className="flex gap-2" onSubmit={async (e) => {
        e.preventDefault(); const kg = Number(wInput); if (!(kg > 30 && kg < 300)) return;
        await db.weights.put({ date: today(), kg }); setWInput('');
      }}>
        <label className="flex grow items-center gap-2 text-sm font-bold">Today&#39;s weight
          <input className="card h-11 w-24 rounded-xl px-2 text-base" type="number" step="0.1" inputMode="decimal" value={wInput} onChange={(e) => setWInput(e.target.value)} placeholder="kg" />
        </label>
        <button className="btn">Log weight</button>
      </form>

      <section className="card flex flex-col gap-2 p-3.5">
        <div className="flex items-baseline justify-between"><h2 className="m-0 text-sm font-bold">Calories</h2><span className="text-xs font-semibold text-muted">goal {fmt(t.kcal)}</span></div>
        <div className="h-36" role="img" aria-label={`Daily calories: ${bars.map((b) => b.kcal).join(', ')}`}>
          <ResponsiveContainer>
            <BarChart data={bars} margin={{ top: 4, right: 0, left: 0, bottom: 0 }}>
              <XAxis dataKey="day" tickLine={false} axisLine={false} fontSize={11} interval={range === 7 ? 0 : 4} />
              <YAxis hide domain={[0, (max: number) => Math.max(max, t.kcal * 1.2)]} />
              <Tooltip cursor={{ fill: '#DDEFD3' }} formatter={(v) => [`${v} kcal`, '']} />
              <ReferenceLine y={t.kcal} stroke="#12301F" strokeDasharray="5 4" strokeOpacity={0.5} />
              <Bar dataKey="kcal" stroke="#12301F" strokeWidth={2} radius={[6, 6, 2, 2]} isAnimationActive={false}>
                {bars.map((b, i) => <Cell key={i} fill={b.kcal > t.kcal ? '#D9534F' : b.isToday ? '#D5EBCB' : '#2FA35A'} />)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
        <span className="text-xs text-muted">Green = within goal, red = over, pale = today so far.</span>
      </section>

      <section className="card flex flex-col gap-1.5 p-3.5">
        <h2 className="m-0 text-sm font-bold">Average per logged day</h2>
        <ul className="m-0 grid grid-cols-2 gap-x-3 gap-y-1 p-0 text-sm">
          {(['kcal', 'protein', 'carbs', 'fat', 'fibre', 'sugars', 'salt', 'satfat'] as NutrientKey[]).map((k) => (
            <li key={k} className="flex justify-between"><span>{NUTRIENT_INFO[k].label}</span><span className="num font-bold">{fmt(avg[k] ?? 0)} / {fmt(t[k])}</span></li>
          ))}
        </ul>
      </section>
    </Screen>
  );
}
