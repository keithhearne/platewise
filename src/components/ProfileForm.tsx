import { useState } from 'react';
import type { Activity, Goal, Profile, Sex } from '../lib/types';
import { ACTIVITY_LABEL, kcalTarget } from '../lib/nutrition';

const field = 'card h-12 w-full rounded-2xl px-3 text-base font-semibold';
const lbl = 'flex flex-col gap-1 text-sm font-bold';

export default function ProfileForm({ initial, submitLabel, onSave }: { initial?: Profile; submitLabel: string; onSave: (p: Profile) => void }) {
  const [p, setP] = useState<Profile>(initial ?? {
    id: 'me', sex: 'female', age: 35, heightCm: 170, weightKg: 70, activity: 'light', goal: 'maintain',
    rateKgPerWeek: 0.5, plateCm: 27, createdAt: Date.now(),
  });
  const set = <K extends keyof Profile>(k: K, v: Profile[K]) => setP((x) => ({ ...x, [k]: v }));
  const numSet = (k: 'age' | 'heightCm' | 'weightKg' | 'plateCm' | 'targetWeightKg') => (e: React.ChangeEvent<HTMLInputElement>) =>
    set(k, e.target.value === '' ? (undefined as never) : Number(e.target.value));
  const valid = p.age >= 16 && p.age <= 110 && p.heightCm >= 120 && p.heightCm <= 230 && p.weightKg >= 30 && p.weightKg <= 300;

  return (
    <form className="flex flex-col gap-3" onSubmit={(e) => { e.preventDefault(); if (valid) onSave(p); }}>
      <label className={lbl}>Name (optional)<input className={field} value={p.name ?? ''} onChange={(e) => set('name', e.target.value)} autoComplete="off" /></label>
      <fieldset className="flex flex-col gap-1">
        <legend className="text-sm font-bold">Sex (for energy and nutrient targets)</legend>
        <div className="flex gap-2">
          {(['female', 'male'] as Sex[]).map((s) => (
            <button type="button" key={s} onClick={() => set('sex', s)} aria-pressed={p.sex === s}
              className={`btn flex-1 capitalize ${p.sex === s ? 'btn-dark' : ''}`}>{s}</button>
          ))}
        </div>
      </fieldset>
      <div className="grid grid-cols-3 gap-2">
        <label className={lbl}>Age<input className={field} type="number" inputMode="numeric" value={p.age ?? ''} onChange={numSet('age')} /></label>
        <label className={lbl}>Height cm<input className={field} type="number" inputMode="numeric" value={p.heightCm ?? ''} onChange={numSet('heightCm')} /></label>
        <label className={lbl}>Weight kg<input className={field} type="number" inputMode="decimal" step="0.1" value={p.weightKg ?? ''} onChange={numSet('weightKg')} /></label>
      </div>
      <label className={lbl}>Activity
        <select className={field} value={p.activity} onChange={(e) => set('activity', e.target.value as Activity)}>
          {Object.entries(ACTIVITY_LABEL).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
        </select>
      </label>
      <fieldset className="flex flex-col gap-1">
        <legend className="text-sm font-bold">Goal</legend>
        <div className="flex gap-2">
          {(['lose', 'maintain', 'gain'] as Goal[]).map((g) => (
            <button type="button" key={g} onClick={() => set('goal', g)} aria-pressed={p.goal === g}
              className={`btn flex-1 capitalize ${p.goal === g ? 'btn-dark' : ''}`}>{g}</button>
          ))}
        </div>
      </fieldset>
      {p.goal !== 'maintain' && (
        <div className="grid grid-cols-2 gap-2">
          <label className={lbl}>Rate per week
            <select className={field} value={p.rateKgPerWeek} onChange={(e) => set('rateKgPerWeek', Number(e.target.value))}>
              {[0.25, 0.5, 0.75].map((r) => <option key={r} value={r}>{r} kg</option>)}
            </select>
          </label>
          <label className={lbl}>Target weight kg<input className={field} type="number" inputMode="decimal" step="0.1" value={p.targetWeightKg ?? ''} onChange={numSet('targetWeightKg')} /></label>
        </div>
      )}
      <label className={lbl}>Your usual dinner plate (cm across)
        <input className={field} type="number" inputMode="numeric" value={p.plateCm ?? ''} onChange={numSet('plateCm')} />
        <span className="text-xs font-medium text-muted">Most dinner plates are 26–28 cm; side plates about 20 cm. Measure yours for better estimates.</span>
      </label>
      {valid && <p className="m-0 text-sm font-semibold">Daily target: <span className="num">{kcalTarget(p).toLocaleString()}</span> kcal</p>}
      <button type="submit" disabled={!valid} className="btn btn-dark h-14 font-display text-lg disabled:opacity-50">{submitLabel}</button>
    </form>
  );
}
