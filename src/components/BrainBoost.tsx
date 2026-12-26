import { useEffect, useRef, useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { Bell, Brain, ChevronRight, ExternalLink, Info, TriangleAlert, X } from 'lucide-react';
import { db } from '../lib/db';
import { today } from '../lib/dates';
import { quotesEnabled } from '../lib/quotes';
import {
  BRAIN_CHANGED, BRAIN_FACTS, BRAIN_OPEN, EVIDENCE, brainEnabled, markSeen, notePopped, openBrainPanel, seenIds, shouldPop, unlockedFacts,
  type BrainFact, type Evidence,
} from '../lib/brainFacts';

function useBrainState() {
  const profile = useLiveQuery(() => db.profile.get('me'), []);
  const [, bump] = useState(0);
  useEffect(() => {
    const on = () => bump((n) => n + 1);
    window.addEventListener(BRAIN_CHANGED, on);
    return () => window.removeEventListener(BRAIN_CHANGED, on);
  }, []);
  const facts = profile ? unlockedFacts(profile.createdAt) : [];
  const seen = seenIds();
  return { facts, unseen: facts.filter((f) => !seen.includes(f.id)), enabled: brainEnabled() };
}

/** Bell for the Today header, with a count of new facts. */
export function BrainBell() {
  const { unseen, enabled } = useBrainState();
  if (!enabled) return null;
  return (
    <button onClick={() => openBrainPanel()} className="card relative flex size-11 shrink-0 items-center justify-center rounded-full"
      aria-label={`Brain boost facts${unseen.length ? `, ${unseen.length} new` : ''}`}>
      <Bell size={20} aria-hidden />
      {unseen.length > 0 && (
        <span className="num absolute -top-1 -right-1 min-w-5 rounded-full border-2 border-ink bg-violet px-1 text-center text-[11px] leading-4 font-bold text-white">{unseen.length}</span>
      )}
    </button>
  );
}

function FactCard({ f, isNew, highlight }: { f: BrainFact; isNew: boolean; highlight: boolean }) {
  const ev = EVIDENCE[f.evidence];
  return (
    <article id={`fact-${f.id}`} className={`card flex flex-col gap-1.5 p-3 ${highlight ? 'shadow-comic' : ''}`}>
      <div className="flex items-start justify-between gap-2">
        <h3 className="m-0 font-display text-base leading-tight">{f.title}</h3>
        {isNew && <span className="shrink-0 rounded-full bg-violet px-2 py-0.5 text-[10px] font-extrabold text-white uppercase">New</span>}
      </div>
      <p className="m-0 text-[13px] leading-snug">{f.text}</p>
      {f.caution && <p className="m-0 flex gap-1.5 rounded-xl bg-sun px-2 py-1.5 text-[12px] font-semibold"><TriangleAlert size={14} className="mt-0.5 shrink-0" aria-hidden />{f.caution}</p>}
      <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5">
        <span className={`rounded-full border-2 border-ink px-2 py-0.5 text-[11px] font-bold ${ev.cls}`} title={ev.help}>Evidence: {ev.label.toLowerCase()}</span>
        <a href={f.source.url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-[12px] font-bold">
          {f.source.label} <ExternalLink size={12} aria-hidden /><span className="sr-only">(opens in a new tab)</span>
        </a>
      </div>
    </article>
  );
}

/** Side panel and the occasional pop-up. Mounted once in the app shell. */
export function BrainBoost({ ready }: { ready: boolean }) {
  const { facts, unseen, enabled } = useBrainState();
  const [open, setOpen] = useState(false);
  const [focusId, setFocusId] = useState<string | undefined>();
  const [newIds, setNewIds] = useState<string[]>([]);
  const [filter, setFilter] = useState<Evidence | 'all'>('all');
  const [pop, setPop] = useState<BrainFact | null>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  // If the daily quote will show on this app open, skip the brain pop-up so they don't stack.
  const quoteThisOpen = useRef(quotesEnabled() && localStorage.getItem('pw.quoteDay') !== today());

  useEffect(() => {
    const onOpen = (e: Event) => {
      const id = (e as CustomEvent<string | undefined>).detail;
      const seen = seenIds();
      setNewIds(facts.filter((f) => !seen.includes(f.id)).map((f) => f.id));
      setFocusId(id); setFilter('all'); setPop(null); setOpen(true);
      markSeen(facts.map((f) => f.id));
    };
    window.addEventListener(BRAIN_OPEN, onOpen);
    return () => window.removeEventListener(BRAIN_OPEN, onOpen);
  }, [facts]);

  // Occasional pop-up: a new fact, at most every other day, a few seconds after opening.
  useEffect(() => {
    if (!ready || !enabled || quoteThisOpen.current || !unseen.length || !shouldPop()) return;
    const t = window.setTimeout(() => { notePopped(); setPop(unseen[0]); }, 4000);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ready, enabled, unseen.length]);

  useEffect(() => {
    if (!open) return;
    closeRef.current?.focus();
    if (focusId) document.getElementById(`fact-${focusId}`)?.scrollIntoView({ block: 'center' });
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(false); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, focusId]);

  const shown = facts.filter((f) => filter === 'all' || f.evidence === filter);
  const filters: (Evidence | 'all')[] = ['all', 'strong', 'some', 'limited', 'none'];

  return (
    <>
      {pop && !open && (
        <div className="fixed inset-x-0 top-[max(12px,env(safe-area-inset-top))] z-30 flex justify-center px-3">
          <div role="status" className="night flex w-full max-w-[440px] flex-col gap-1.5 p-3.5 shadow-comic">
            <div className="flex items-center justify-between gap-2">
              <span className="flex items-center gap-1.5 text-[11px] font-extrabold tracking-wide text-neon uppercase"><Brain size={15} aria-hidden />Brain boost · new fact</span>
              <button onClick={() => setPop(null)} aria-label="Dismiss" className="-m-1 flex size-9 items-center justify-center text-soft"><X size={16} aria-hidden /></button>
            </div>
            <span className="font-display text-base font-bold">{pop.title}</span>
            <span className="line-clamp-2 text-[13px] leading-snug text-soft">{pop.text}</span>
            <div className="flex items-center justify-between gap-2 pt-1">
              <span className={`rounded-full px-2 py-0.5 text-[11px] font-bold text-ink ${EVIDENCE[pop.evidence].cls}`}>Evidence: {EVIDENCE[pop.evidence].label.toLowerCase()}</span>
              <button onClick={() => openBrainPanel(pop.id)} className="inline-flex min-h-9 items-center gap-0.5 text-sm font-bold text-neon">Read more<ChevronRight size={16} aria-hidden /></button>
            </div>
          </div>
        </div>
      )}

      {open && (
        <div className="fixed inset-0 z-40 flex justify-end">
          <div className="absolute inset-0 bg-ink/45" onClick={() => setOpen(false)} aria-hidden />
          <aside role="dialog" aria-modal="true" aria-labelledby="brain-title"
            className="relative flex h-full w-[min(88vw,400px)] flex-col border-l-[3px] border-ink bg-ground">
            <header className="flex flex-col gap-1 border-b-2 border-ink px-4 pt-[max(16px,env(safe-area-inset-top))] pb-3">
              <div className="flex items-center justify-between gap-2">
                <h2 id="brain-title" className="m-0 flex items-center gap-2 font-display text-xl"><Brain size={22} className="text-violet" aria-hidden />Brain boost</h2>
                <button ref={closeRef} onClick={() => setOpen(false)} aria-label="Close" className="card flex size-10 items-center justify-center rounded-full"><X size={18} aria-hidden /></button>
              </div>
              <p className="m-0 text-[13px] text-muted">What the research says about supplements for focus and memory. A new fact unlocks each day.</p>
              <div className="flex flex-wrap gap-1 pt-1" role="group" aria-label="Filter by evidence">
                {filters.map((x) => (
                  <button key={x} aria-pressed={filter === x} onClick={() => setFilter(x)}
                    className={`min-h-8 rounded-full border-2 border-ink px-2.5 text-[12px] font-bold ${filter === x ? 'bg-night text-neon' : 'bg-white'}`}>
                    {x === 'all' ? 'All' : EVIDENCE[x].label}
                  </button>
                ))}
              </div>
            </header>
            <div className="flex grow flex-col gap-2.5 overflow-y-auto px-4 py-3">
              {shown.length === 0 && <p className="m-0 text-sm text-muted">No facts with this rating unlocked yet.</p>}
              {shown.map((f) => <FactCard key={f.id} f={f} isNew={newIds.includes(f.id)} highlight={f.id === focusId} />)}
              {facts.length < BRAIN_FACTS.length && <p className="m-0 text-center text-xs font-semibold text-muted">{BRAIN_FACTS.length - facts.length} more facts to unlock</p>}
              <p className="m-0 flex gap-1.5 text-[11px] leading-snug text-muted"><Info size={14} className="mt-0.5 shrink-0" aria-hidden />
                General information, not medical advice. Food first: supplements can interact with medicines, so check with a GP or pharmacist before starting one.</p>
            </div>
          </aside>
        </div>
      )}
    </>
  );
}
