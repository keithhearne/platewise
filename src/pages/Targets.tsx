import { useEffect, useMemo, useState } from 'react';
import { ExternalLink, LoaderCircle, MapPin, Pill as PillIcon, CookingPot, UtensilsCrossed, Leaf } from 'lucide-react';
import { useProfile } from '../lib/useProfile';
import { useGaps } from '../lib/useGaps';
import { fmt, NUTRIENT_INFO, RADAR_KEYS } from '../lib/nutrition';
import { CUISINES, DISHES, SUPPLEMENTS, SUPPLEMENT_SOURCING, geocode, nearbyRestaurants, prettyCuisine, recipeLinks, type Place } from '../lib/targetsHelp';
import type { NutrientKey } from '../lib/types';
import { Screen } from '../components/ui';

type Tab = 'supplements' | 'home' | 'out';
const TABS: { id: Tab; label: string; icon: typeof PillIcon }[] = [
  { id: 'supplements', label: 'Supplements', icon: PillIcon },
  { id: 'home', label: 'Make at home', icon: CookingPot },
  { id: 'out', label: 'Eat out', icon: UtensilsCrossed },
];

const ext = { target: '_blank', rel: 'noopener noreferrer' } as const;

function Supplements({ picked, pct, avg, t }: { picked: NutrientKey[]; pct: (k: NutrientKey) => number; avg: Record<string, number | undefined>; t: Record<NutrientKey, number> }) {
  const list = picked.filter((k) => SUPPLEMENTS[k]);
  return (
    <div className="flex flex-col gap-2.5">
      {list.length === 0 && <p className="card m-0 p-3 text-sm">No supplement guidance for the selected nutrients. Food is the best route here.</p>}
      {list.map((k) => {
        const s = SUPPLEMENTS[k]!;
        return (
          <article key={k} className="card flex flex-col gap-2 p-3.5">
            <div className="flex items-start justify-between gap-2">
              <h3 className="m-0 font-display text-lg leading-tight">{s.title}</h3>
              {s.foodFirst && <span className="shrink-0 rounded-full border-2 border-ink bg-mint px-2 py-0.5 text-[11px] font-bold">Food first</span>}
            </div>
            <span className="text-sm font-semibold text-muted">{NUTRIENT_INFO[k].label}: your average {fmt(avg[k] ?? 0, NUTRIENT_INFO[k].unit)} of {fmt(t[k], NUTRIENT_INFO[k].unit)} ({Math.round(pct(k))}%)</span>
            <p className="m-0 text-sm leading-snug">{s.when}</p>
            {s.dose && <p className="m-0 text-sm"><b>NHS guidance:</b> {s.dose}</p>}
            <p className="m-0 text-sm"><b>Safe amount:</b> {s.safeMax}</p>
            {s.caution && <p className="m-0 rounded-xl bg-sun px-2.5 py-1.5 text-sm font-semibold">{s.caution}</p>}
            <a href={s.nhs} {...ext} className="inline-flex items-center gap-1 self-start text-sm font-bold">NHS advice <ExternalLink size={14} aria-hidden /><span className="sr-only">(opens in a new tab)</span></a>
          </article>
        );
      })}
      <section className="night flex flex-col gap-1.5 p-3.5 text-sm">
        <h3 className="m-0 font-display text-base text-neon">Buying supplements safely</h3>
        <ul className="m-0 flex list-disc flex-col gap-1 pl-5 text-soft">{SUPPLEMENT_SOURCING.map((x) => <li key={x}>{x}</li>)}</ul>
      </section>
      <p className="m-0 text-xs text-muted">General guidance from NHS pages, not personal medical advice. Your targets are EU (EFSA) values, which are a little higher than the UK figures the NHS quotes.</p>
    </div>
  );
}

function Home({ picked }: { picked: NutrientKey[] }) {
  const ranked = useMemo(() => DISHES
    .map((d) => ({ d, hits: d.for.filter((k) => picked.includes(k)) }))
    .filter((x) => x.hits.length)
    .sort((a, b) => b.hits.length - a.hits.length)
    .slice(0, 8), [picked]);
  return (
    <div className="flex flex-col gap-2.5">
      {ranked.map(({ d, hits }) => (
        <article key={d.name} className="card flex flex-col gap-1.5 p-3.5">
          <h3 className="m-0 font-display text-lg leading-tight">{d.name}</h3>
          <p className="m-0 text-sm leading-snug">{d.why}</p>
          <div className="flex flex-wrap gap-1">
            {hits.map((k) => <span key={k} className="rounded-full bg-night px-2 py-0.5 text-[11px] font-bold text-neon">{NUTRIENT_INFO[k].label}</span>)}
          </div>
          <div className="flex flex-wrap gap-x-4 gap-y-1 pt-1">
            {recipeLinks(d.search).map((l) => (
              <a key={l.site} href={l.url} {...ext} className="inline-flex items-center gap-1 text-sm font-bold">{l.site} recipes <ExternalLink size={14} aria-hidden /><span className="sr-only">(opens in a new tab)</span></a>
            ))}
          </div>
        </article>
      ))}
      <p className="m-0 text-xs text-muted">Links open recipe searches on other sites. Log what you cook with Snap to see it on your radar.</p>
    </div>
  );
}

function EatOut({ picked }: { picked: NutrientKey[] }) {
  const [state, setState] = useState<'idle' | 'locating' | 'searching' | 'done' | 'error'>('idle');
  const [msg, setMsg] = useState('');
  const [where, setWhere] = useState('');
  const [town, setTown] = useState('');
  const [places, setPlaces] = useState<Place[]>([]);
  const [veg, setVeg] = useState(false);

  async function search(lat: number, lon: number, label: string) {
    setState('searching'); setWhere(label);
    try { setPlaces(await nearbyRestaurants(lat, lon)); setState('done'); }
    catch (e) { setMsg((e as Error).message); setState('error'); }
  }
  function useLocation() {
    if (!navigator.geolocation) { setMsg('Location is not available in this browser. Type a town or postcode instead.'); setState('error'); return; }
    setState('locating');
    navigator.geolocation.getCurrentPosition(
      (p) => search(p.coords.latitude, p.coords.longitude, 'near you'),
      () => { setMsg('Location permission was not given. Type a town or postcode instead.'); setState('error'); },
      { enableHighAccuracy: false, timeout: 15000, maximumAge: 600000 },
    );
  }
  async function byTown(e: React.FormEvent) {
    e.preventDefault(); if (!town.trim()) return;
    setState('searching');
    try {
      const g = await geocode(town.trim());
      if (!g) { setMsg(`Couldn't find "${town}".`); setState('error'); return; }
      await search(g.lat, g.lon, `near ${g.label}`);
    } catch (err) { setMsg((err as Error).message); setState('error'); }
  }

  const groups = picked.filter((k) => CUISINES[k]).map((k) => {
    const c = CUISINES[k]!;
    const match = places.filter((p) => p.cuisine.some((x) => c.cuisines.includes(x)) || (veg && p.cuisine.some((x) => x === 'vegetarian' || x === 'vegan')));
    return { k, c, match: match.slice(0, 5) };
  });

  return (
    <div className="flex flex-col gap-2.5">
      <section className="card flex flex-col gap-2 p-3.5">
        <p className="m-0 text-sm">Find restaurants nearby whose usual dishes are good for what you're low on. Only a rounded location (about 100 m) is sent to OpenStreetMap to search, and it isn't saved.</p>
        <button className="btn btn-dark" onClick={useLocation} disabled={state === 'locating' || state === 'searching'}><MapPin size={18} aria-hidden />Use my location</button>
        <form className="flex gap-2" onSubmit={byTown}>
          <label className="flex grow"><span className="sr-only">Town or postcode</span>
            <input className="card h-11 w-full rounded-full px-3" placeholder="or type a town / postcode" value={town} onChange={(e) => setTown(e.target.value)} />
          </label>
          <button className="btn">Search</button>
        </form>
        <label className="flex items-center gap-2 text-sm font-semibold">
          <input type="checkbox" checked={veg} onChange={(e) => setVeg(e.target.checked)} className="size-5 accent-[#3A1C40]" />
          <Leaf size={16} aria-hidden />Show vegetarian options
        </label>
      </section>

      {(state === 'locating' || state === 'searching') && (
        <p role="status" className="card m-0 flex items-center gap-2 p-3 font-bold"><LoaderCircle className="animate-spin" size={18} aria-hidden />{state === 'locating' ? 'Finding your location…' : 'Searching OpenStreetMap…'}</p>
      )}
      {state === 'error' && <p role="alert" className="card m-0 bg-sun p-3 text-sm font-semibold">{msg}</p>}

      {groups.map(({ k, c, match }) => (
        <article key={k} className="card flex flex-col gap-2 p-3.5">
          <h3 className="m-0 font-display text-lg leading-tight">Low on {NUTRIENT_INFO[k].label.toLowerCase()}?</h3>
          <p className="m-0 text-sm">Order {veg && c.veg ? c.veg : c.order}. Try {c.cuisines.slice(0, 4).map(prettyCuisine).join(', ')} places.</p>
          {state === 'done' && (match.length ? (
            <ul className="m-0 flex list-none flex-col gap-1 p-0">
              {match.map((p) => (
                <li key={p.id}>
                  <a href={p.url} {...ext} className="flex items-center justify-between gap-2 rounded-xl bg-lilac px-2.5 py-2 text-sm no-underline">
                    <span className="flex flex-col"><span className="font-bold">{p.name}</span><span className="text-xs text-muted">{p.cuisine.map(prettyCuisine).join(', ')}</span></span>
                    <span className="num font-bold whitespace-nowrap">{p.distM < 1000 ? `${p.distM} m` : `${(p.distM / 1000).toFixed(1)} km`}</span>
                  </a>
                </li>
              ))}
            </ul>
          ) : <span className="text-sm text-muted">No matching places found {where} (within 1.5 km).</span>)}
        </article>
      ))}
      {state === 'done' && <p className="m-0 text-xs text-muted">{places.length} places with a listed cuisine found {where}. Restaurant data © OpenStreetMap contributors (ODbL). Menus vary, so check what they serve.</p>}
    </div>
  );
}

export default function Targets() {
  const { t } = useProfile();
  const g = useGaps(t);
  const [tab, setTab] = useState<Tab>('supplements');
  const [picked, setPicked] = useState<NutrientKey[] | null>(null);
  useEffect(() => { if (g && picked === null) setPicked(g.gaps.length ? g.gaps.slice(0, 3) : []); }, [g, picked]);
  if (!t || !g || picked === null) return null;

  const toggle = (k: NutrientKey) => setPicked((p) => (p!.includes(k) ? p!.filter((x) => x !== k) : [...p!, k]));

  return (
    <Screen title="Meeting your targets" back="/insights">
      <section className="night flex flex-col gap-2 p-3.5 shadow-comic">
        <span className="text-sm text-soft">
          {g.days === 0 ? 'Log a few days of meals to see your gaps. Meanwhile, pick a nutrient to explore.'
            : g.gaps.length ? `Under 70% of target over the last ${g.days} logged day${g.days > 1 ? 's' : ''}${g.todayOnly ? ' (today so far)' : ''}. Tap to choose which to work on.`
              : 'You are meeting all your key targets. Pick any nutrient to explore.'}
        </span>
        <div className="flex flex-wrap gap-1.5" role="group" aria-label="Nutrients to work on">
          {RADAR_KEYS.map((k) => {
            const on = picked.includes(k); const low = g.gaps.includes(k);
            return (
              <button key={k} aria-pressed={on} onClick={() => toggle(k)}
                className={`rounded-full border-2 px-2.5 py-1 text-[13px] font-bold ${on ? 'border-neon bg-neon text-ink' : low ? 'border-[#FF9E7A] text-[#FF9E7A]' : 'border-night-line text-soft'}`}>
                {NUTRIENT_INFO[k].label}{g.days > 0 && ` ${Math.round(g.pct(k))}%`}
              </button>
            );
          })}
        </div>
      </section>

      <div className="grid grid-cols-3 gap-1.5" role="tablist" aria-label="Ways to meet your targets">
        {TABS.map(({ id, label, icon: Icon }) => (
          <button key={id} role="tab" aria-selected={tab === id} onClick={() => setTab(id)}
            className={`btn h-14 flex-col gap-0.5 rounded-2xl px-1 text-[12px] leading-tight ${tab === id ? 'btn-dark' : ''}`}>
            <Icon size={18} aria-hidden />{label}
          </button>
        ))}
      </div>

      {picked.length === 0 ? <p className="card m-0 p-3 text-sm">Choose at least one nutrient above.</p>
        : tab === 'supplements' ? <Supplements picked={picked} pct={g.pct} avg={g.avg} t={t} />
          : tab === 'home' ? <Home picked={picked} />
            : <EatOut picked={picked} />}
    </Screen>
  );
}
