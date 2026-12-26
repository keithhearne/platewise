import { useRef, useState } from 'react';
import { db, exportAll, importAll } from '../lib/db';
import { useProfile } from '../lib/useProfile';
import { today } from '../lib/dates';
import ProfileForm from '../components/ProfileForm';
import { Screen } from '../components/ui';
import { fmt, NUTRIENT_INFO, RADAR_KEYS, bmr, tdee } from '../lib/nutrition';
import { quotesEnabled, setQuotesEnabled } from '../lib/quotes';
import { brainEnabled, setBrainEnabled } from '../lib/brainFacts';

export default function ProfilePage() {
  const { profile, t } = useProfile();
  const [saved, setSaved] = useState('');
  const fileRef = useRef<HTMLInputElement>(null);
  const [quotes, setQuotes] = useState(quotesEnabled);
  const [brain, setBrain] = useState(brainEnabled);
  if (!profile || !t) return null;

  const download = async () => {
    const url = URL.createObjectURL(await exportAll());
    const a = Object.assign(document.createElement('a'), { href: url, download: `platewise-backup-${today()}.json` });
    a.click(); URL.revokeObjectURL(url);
  };

  return (
    <Screen title="Profile" sub={profile.name || 'You'}>
      <div className="night grid grid-cols-3 gap-2 p-4 text-center">
        <div><div className="text-xs text-soft">Resting</div><div className="num text-xl font-bold">{fmt(bmr(profile))}</div></div>
        <div><div className="text-xs text-soft">Maintenance</div><div className="num text-xl font-bold">{fmt(tdee(profile))}</div></div>
        <div><div className="text-xs text-soft">Your target</div><div className="num text-xl font-bold text-neon">{fmt(t.kcal)}</div></div>
      </div>
      <details className="card p-3">
        <summary className="cursor-pointer font-bold">Daily nutrient targets (EFSA)</summary>
        <ul className="m-0 mt-2 grid grid-cols-2 gap-x-3 gap-y-1 p-0 text-sm">
          {(['protein', 'carbs', 'fat', ...RADAR_KEYS.filter((k) => k !== 'protein'), 'zinc', 'potassium', 'iodine', 'vitA'] as const).map((k) => (
            <li key={k} className="flex justify-between"><span>{NUTRIENT_INFO[k].label}</span><span className="num font-bold">{fmt(t[k], NUTRIENT_INFO[k].unit)}</span></li>
          ))}
          <li className="flex justify-between"><span>Salt (max)</span><span className="num font-bold">6 g</span></li>
          <li className="flex justify-between"><span>Sugars (max)</span><span className="num font-bold">90 g</span></li>
        </ul>
      </details>
      <ProfileForm initial={profile} submitLabel="Save profile" onSave={async (p) => {
        await db.profile.put(p);
        if (p.weightKg !== profile.weightKg) await db.weights.put({ date: today(), kg: p.weightKg });
        setSaved('Saved'); setTimeout(() => setSaved(''), 2000);
      }} />
      <p role="status" className="m-0 h-5 text-sm font-bold">{saved}</p>
      <section className="card flex flex-col gap-1 p-3">
        <label className="flex items-center justify-between gap-3">
          <span className="flex flex-col">
            <span className="font-display text-lg">Quotes & food facts</span>
            <span className="text-sm text-muted">A motivational quote once a day, and a fun food fact after you log a meal.</span>
          </span>
          <input type="checkbox" role="switch" checked={quotes} className="size-6 shrink-0 accent-[#1D4A2A]"
            onChange={(e) => { setQuotes(e.target.checked); setQuotesEnabled(e.target.checked); }} />
        </label>
        <label className="mt-2 flex items-center justify-between gap-3 border-t-2 border-dashed border-ink/20 pt-3">
          <span className="flex flex-col">
            <span className="font-display text-lg">Brain boost facts</span>
            <span className="text-sm text-muted">Evidence-rated facts about supplements for focus and memory: a bell on Today and an occasional pop-up.</span>
          </span>
          <input type="checkbox" role="switch" checked={brain} className="size-6 shrink-0 accent-[#1D4A2A]"
            onChange={(e) => { setBrain(e.target.checked); setBrainEnabled(e.target.checked); }} />
        </label>
      </section>
      <section className="card flex flex-col gap-2 p-3">
        <h2 className="m-0 font-display text-lg">Your data</h2>
        <p className="m-0 text-sm text-muted">Everything is stored in this browser only. Make a backup file now and then, and use it to move to a new phone.</p>
        <div className="flex gap-2">
          <button className="btn flex-1" onClick={download}>Download backup</button>
          <button className="btn flex-1" onClick={() => fileRef.current?.click()}>Restore backup</button>
          <input ref={fileRef} type="file" accept="application/json" hidden onChange={async (e) => {
            const f = e.target.files?.[0]; if (!f) return;
            if (!confirm('Restoring replaces everything on this device with the backup. Continue?')) return;
            try { await importAll(f); setSaved('Backup restored'); } catch (err) { alert((err as Error).message); }
          }} />
        </div>
      </section>
      <p className="m-0 text-xs text-muted">Nutrition data: McCance and Widdowson's Composition of Foods Integrated Dataset (CoFID) 2021, Public Health England, Open Government Licence v3.0. Targets: EFSA Dietary Reference Values. Food recognition: MobileCLIP (Apple). Estimates only — not medical advice.</p>
    </Screen>
  );
}
