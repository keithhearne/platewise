import type { ReactNode } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { CalendarDays, Camera, ChartColumn, House, UserRound, ChevronLeft, ChefHat } from 'lucide-react';

export function Screen({ title, sub, back, right, children }: { title: string; sub?: string; back?: string; right?: ReactNode; children: ReactNode }) {
  return (
    <main className="mx-auto flex min-h-dvh max-w-[480px] flex-col gap-3 px-[18px] pt-[max(22px,env(safe-area-inset-top))] pb-32">
      <header className="flex items-center gap-2.5">
        {back && (
          <Link to={back} aria-label="Back" className="card flex size-11 shrink-0 items-center justify-center rounded-full">
            <ChevronLeft size={20} strokeWidth={2.4} aria-hidden />
          </Link>
        )}
        <div className="flex grow flex-col">
          {sub && <span className="text-[13px] font-semibold text-muted">{sub}</span>}
          <h1 className="m-0 font-display text-[28px] leading-tight font-extrabold tracking-tight">{title}</h1>
        </div>
        {right}
      </header>
      {children}
    </main>
  );
}

export function Pill({ children, tone = 'white' }: { children: ReactNode; tone?: 'white' | 'sun' | 'mint' | 'coral' }) {
  const bg = { white: 'bg-white', sun: 'bg-sun', mint: 'bg-mint', coral: 'bg-coral' }[tone];
  return <span className={`${bg} rounded-full border-2 border-ink px-2.5 py-1 text-xs font-bold whitespace-nowrap`}>{children}</span>;
}

export function MacroBar({ p, c, f, total }: { p: number; c: number; f: number; total: number }) {
  const w = (x: number) => `${Math.min(100, (x / Math.max(total, 1)) * 100)}%`;
  return (
    <div className="flex h-3.5 gap-[3px] overflow-hidden rounded-full bg-night-2" aria-hidden>
      <div className="bg-violet" style={{ width: w(p * 4) }} />
      <div className="bg-cyan" style={{ width: w(c * 4) }} />
      <div className="bg-neon" style={{ width: w(f * 9) }} />
    </div>
  );
}

export function Legend() {
  return (
    <div className="flex gap-3.5 text-xs text-soft">
      {[['bg-violet', 'Protein'], ['bg-cyan', 'Carbs'], ['bg-neon', 'Fat']].map(([c, l]) => (
        <span key={l} className="flex items-center gap-1.5"><span className={`size-2 rounded-full ${c}`} />{l}</span>
      ))}
    </div>
  );
}

const navCls = ({ isActive }: { isActive: boolean }) =>
  `flex size-10 items-center justify-center rounded-full ${isActive ? 'bg-lilac text-ink' : 'text-muted'}`;

export function BottomNav() {
  return (
    <nav className="fixed inset-x-0 bottom-[max(18px,env(safe-area-inset-bottom))] z-20 mx-auto flex h-[68px] w-[calc(100%-36px)] max-w-[444px] items-center justify-between rounded-full border-2 border-ink bg-white pr-2 pl-3 shadow-comic">
      <NavLink to="/" end className={navCls} aria-label="Today"><House size={23} aria-hidden /></NavLink>
      <NavLink to="/ideas" className={navCls} aria-label="Meal ideas"><ChefHat size={23} aria-hidden /></NavLink>
      <NavLink to="/insights" className={navCls} aria-label="Insights"><ChartColumn size={23} aria-hidden /></NavLink>
      <NavLink to="/calendar" className={navCls} aria-label="Calendar"><CalendarDays size={23} aria-hidden /></NavLink>
      <NavLink to="/profile" className={navCls} aria-label="Profile"><UserRound size={23} aria-hidden /></NavLink>
      <Link to="/snap" className="flex h-[50px] items-center gap-2 rounded-full bg-night px-4 font-display text-base font-bold text-neon">
        <Camera size={20} strokeWidth={2.4} aria-hidden />Snap
      </Link>
    </nav>
  );
}

export function Stat({ label, value, unit, of, color }: { label: string; value: string; unit?: string; of?: string; color: string }) {
  return (
    <div className="card flex flex-col gap-1 p-3">
      <span className="text-xs font-bold">{label}</span>
      <span className="num text-[22px] font-bold">{value}{unit && <span className="text-sm">{unit}</span>}</span>
      {of && <span className="text-[11px] font-semibold text-muted">{of}</span>}
      <span className="sr-only">{color}</span>
    </div>
  );
}
