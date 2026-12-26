import type { Label, Portion } from './types';

/** The part of a plate food sits on is smaller than the rim: ~82% of the diameter. */
export const plateFoodAreaCm2 = (plateCm: number) => Math.PI * ((plateCm * 0.82) / 2) ** 2;
export const BOWL_ML = { small: 300, medium: 500, large: 750 } as const;
export const HEIGHTS = [
  { cm: 1, label: 'Flat' },
  { cm: 2, label: 'Normal' },
  { cm: 3.5, label: 'Heaped' },
  { cm: 5, label: 'Piled high' },
];

/** Typical UK serving (g) by CoFID food group, used to start the plate slider somewhere sensible. */
export function typicalServing(group: string, l?: Pick<Label, 'h' | 'density' | 'serve'>): number {
  if (l?.serve) return l.serve;                                    // per-food override
  const main = (l?.h ?? 0) >= 2.5 && (l?.density ?? 0) >= 0.85;    // dense, deep foods: lasagne, pies
  if (/^DA/.test(group)) return 180;                               // potatoes
  if (/^(D|F)/.test(group)) return main ? 350 : 80;                // vegetables & fruit (veg curry is a main)
  if (/R$/.test(group)) return 350;                                // recipes / mixed dishes
  if (/^(J|M)/.test(group)) return 140;                            // fish, meat
  if (main) return 350;
  if (/^A/.test(group)) return 180;                                // rice, pasta, grains
  return 120;
}

/** Default portion for a recognised food. Plate foods start at a typical serving, shown as a share of your plate. */
export function defaultPortion(l: Label, group = '', plateCm = 27): Portion {
  switch (l.mode) {
    case 'plate': {
      const h = l.h ?? 2;
      const share = typicalServing(group, l) / (plateFoodAreaCm2(plateCm) * h * (l.density ?? 0.8));
      return { mode: 'plate', coverage: Math.min(0.9, Math.max(0.05, Math.round(share * 20) / 20)), height: h };
    }
    case 'bowl': return { mode: 'bowl', bowl: 'medium', fill: 0.7 };
    case 'count': return { mode: 'count', count: 1 };
    case 'glass': return { mode: 'glass', ml: l.ml ?? 250 };
  }
}

/** Grams of food from a portion: area × height × density, bowl volume × fill × density, pieces × weight, or ml × density. */
export function gramsFor(p: Portion, l: Pick<Label, 'density' | 'g' | 'mode'> | undefined, plateCm: number, sg = 1): number {
  if (p.grams != null) return p.grams;
  const density = l?.density ?? 0.8;
  switch (p.mode) {
    case 'plate': return plateFoodAreaCm2(plateCm) * (p.coverage ?? 0.25) * (p.height ?? 2) * density;
    case 'bowl': return BOWL_ML[p.bowl ?? 'medium'] * (p.fill ?? 0.7) * density;
    case 'count': return (p.count ?? 1) * (l?.g ?? 100);
    case 'glass': return (p.ml ?? 250) * (sg || 1);
  }
}

export function describePortion(p: Portion, l?: Label): string {
  if (p.grams != null) return `${Math.round(p.grams)} g`;
  switch (p.mode) {
    case 'plate': return `${Math.round((p.coverage ?? 0) * 100)}% of plate · ${HEIGHTS.find((h) => h.cm === p.height)?.label ?? `${p.height} cm`}`;
    case 'bowl': return `${p.bowl} bowl · ${Math.round((p.fill ?? 0) * 100)}% full`;
    case 'count': return `${p.count} × ${l?.unit ?? 'portion'}`;
    case 'glass': return `${p.ml} ml`;
  }
}
