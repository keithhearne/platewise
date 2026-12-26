import { useEffect, useRef, useState } from 'react';
import { Quote as QuoteIcon, RefreshCw, Sparkles, X } from 'lucide-react';
import { KIND_LABEL, LOGGED_EVENT, pickQuote, quotesEnabled, type Quote } from '../lib/quotes';
import { today } from '../lib/dates';

const DAY_KEY = 'pw.quoteDay';

/** A daily motivational pop-up (first open each day) and a fun food fact after logging a meal. */
export function QuotePopups({ ready }: { ready: boolean }) {
  const [daily, setDaily] = useState<Quote | null>(null);
  const [toast, setToast] = useState<Quote | null>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const timer = useRef<number>(undefined);

  // Daily quote: once per day, a moment after the app opens.
  useEffect(() => {
    if (!ready || !quotesEnabled() || localStorage.getItem(DAY_KEY) === today()) return;
    const t = window.setTimeout(() => {
      localStorage.setItem(DAY_KEY, today());
      setDaily(pickQuote(['athlete', 'philosophy', 'saying']));
    }, 1200);
    return () => clearTimeout(t);
  }, [ready]);

  useEffect(() => {
    if (!daily) return;
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setDaily(null); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [daily]);

  // After a meal is logged: a food fact or food quote, hiding itself after 8 s.
  useEffect(() => {
    const onLogged = () => {
      if (!quotesEnabled()) return;
      setToast(pickQuote(Math.random() < 0.7 ? ['fact'] : ['food']));
      clearTimeout(timer.current);
      timer.current = window.setTimeout(() => setToast(null), 8000);
    };
    window.addEventListener(LOGGED_EVENT, onLogged);
    return () => { window.removeEventListener(LOGGED_EVENT, onLogged); clearTimeout(timer.current); };
  }, []);

  return (
    <>
      {daily && (
        <div className="fixed inset-0 z-40 flex items-end justify-center bg-ink/40 p-4 sm:items-center" onClick={() => setDaily(null)}>
          <div role="dialog" aria-modal="true" aria-labelledby="quote-title" onClick={(e) => e.stopPropagation()}
            className="night relative flex w-full max-w-[420px] flex-col gap-3 p-5 shadow-comic">
            <button ref={closeRef} onClick={() => setDaily(null)} aria-label="Close"
              className="absolute top-2.5 right-2.5 flex size-10 items-center justify-center rounded-full text-soft"><X size={20} aria-hidden /></button>
            <span id="quote-title" className="flex items-center gap-1.5 text-xs font-extrabold tracking-wide text-neon uppercase">
              <QuoteIcon size={16} aria-hidden />Today’s boost · {KIND_LABEL[daily.kind]}
            </span>
            <blockquote className="m-0 pr-6 font-display text-[22px] leading-snug font-bold text-white">“{daily.text}”</blockquote>
            {daily.by && <span className="text-sm font-semibold text-soft">— {daily.by}</span>}
            <div className="flex gap-2 pt-1">
              <button className="btn flex-1 text-ink" onClick={() => setDaily(pickQuote(['athlete', 'philosophy', 'saying']))}><RefreshCw size={16} aria-hidden />Another</button>
              <button className="btn flex-1 bg-neon text-ink" onClick={() => setDaily(null)}>Let’s go</button>
            </div>
          </div>
        </div>
      )}

      <div role="status" aria-live="polite" className="pointer-events-none fixed inset-x-0 top-[max(12px,env(safe-area-inset-top))] z-30 flex justify-center px-4">
        {toast && (
          <div className="card pointer-events-auto flex w-full max-w-[420px] items-start gap-2.5 bg-sun p-3">
            <Sparkles size={20} className="mt-0.5 shrink-0" aria-hidden />
            <span className="flex grow flex-col gap-0.5">
              <span className="text-[11px] font-extrabold tracking-wide uppercase">Meal logged · {KIND_LABEL[toast.kind]}</span>
              <span className="text-sm font-semibold leading-snug">{toast.by ? `“${toast.text}” — ${toast.by}` : toast.text}</span>
            </span>
            <button onClick={() => setToast(null)} aria-label="Dismiss" className="flex size-8 shrink-0 items-center justify-center"><X size={16} aria-hidden /></button>
          </div>
        )}
      </div>
    </>
  );
}
