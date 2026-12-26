import Dexie, { type Table } from 'dexie';
import type { Exercise, Meal, Profile, WeightEntry } from './types';

/** Everything is stored on this device only (IndexedDB). Nothing is sent anywhere. */
class AppDB extends Dexie {
  profile!: Table<Profile, string>;
  meals!: Table<Meal, number>;
  exercise!: Table<Exercise, number>;
  weights!: Table<WeightEntry, string>;
  constructor() {
    super('platewise');
    this.version(1).stores({
      profile: 'id',
      meals: '++id, date, createdAt',
      exercise: '++id, date',
      weights: 'date',
    });
  }
}
export const db = new AppDB();

async function blobToDataUrl(b: Blob): Promise<string> {
  return new Promise((res) => { const r = new FileReader(); r.onload = () => res(r.result as string); r.readAsDataURL(b); });
}

/** Full backup as a JSON file (photos included as data URLs). */
export async function exportAll(): Promise<Blob> {
  const meals = await Promise.all((await db.meals.toArray()).map(async (m) => ({ ...m, photo: m.photo ? await blobToDataUrl(m.photo) : undefined })));
  const data = { app: 'platewise', version: 1, exportedAt: new Date().toISOString(),
    profile: await db.profile.toArray(), meals, exercise: await db.exercise.toArray(), weights: await db.weights.toArray() };
  return new Blob([JSON.stringify(data)], { type: 'application/json' });
}

export async function importAll(file: File) {
  const data = JSON.parse(await file.text());
  if (data.app !== 'platewise') throw new Error('This is not a Platewise backup file.');
  const meals = await Promise.all((data.meals ?? []).map(async (m: Meal & { photo?: string }) => ({
    ...m, photo: m.photo ? await (await fetch(m.photo)).blob() : undefined,
  })));
  await db.transaction('rw', db.profile, db.meals, db.exercise, db.weights, async () => {
    await Promise.all([db.profile.clear(), db.meals.clear(), db.exercise.clear(), db.weights.clear()]);
    await db.profile.bulkAdd(data.profile ?? []);
    await db.meals.bulkAdd(meals);
    await db.exercise.bulkAdd(data.exercise ?? []);
    await db.weights.bulkAdd(data.weights ?? []);
  });
}
