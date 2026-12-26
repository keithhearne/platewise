export type NutrientKey =
  | 'kcal' | 'protein' | 'fat' | 'carbs' | 'sugars' | 'fibre' | 'satfat' | 'omega3' | 'salt'
  | 'potassium' | 'calcium' | 'magnesium' | 'iron' | 'zinc' | 'iodine' | 'selenium'
  | 'vitA' | 'vitD' | 'vitE' | 'thiamin' | 'riboflavin' | 'niacin' | 'vitB6' | 'vitB12' | 'folate' | 'vitC';

export type Nutrients = Partial<Record<NutrientKey, number>>;

/** One CoFID food, values per 100 g. */
export interface Food { code: string; name: string; group: string; sg?: number; n: Nutrients }

export type PortionMode = 'plate' | 'bowl' | 'count' | 'glass';

/** A food the camera can recognise, with how to measure its portion. */
export interface Label {
  id: string; name: string; prompt: string; code: string; mode: PortionMode;
  density?: number; h?: number; unit?: string; g?: number; ml?: number; serve?: number;
}

export interface Portion {
  mode: PortionMode;
  coverage?: number;   // plate: share of the plate's food area, 0-1
  height?: number;     // plate: cm
  bowl?: 'small' | 'medium' | 'large';
  fill?: number;       // bowl: 0-1
  count?: number;      // count: pieces
  ml?: number;         // glass
  grams?: number;      // manual override
}

export interface MealItem {
  code: string; name: string; labelId?: string;
  portion: Portion; grams: number; n: Nutrients;   // n = totals for these grams
}

export type Slot = 'breakfast' | 'lunch' | 'dinner' | 'snack';

export interface Meal {
  id?: number; date: string; time: string; slot: Slot;
  photo?: Blob; items: MealItem[]; createdAt: number;
}

export interface Exercise { id?: number; date: string; kcal: number; note: string }
export interface WeightEntry { date: string; kg: number }

export type Sex = 'female' | 'male';
export type Activity = 'sedentary' | 'light' | 'moderate' | 'active' | 'very';
export type Goal = 'lose' | 'maintain' | 'gain';

export interface Profile {
  id: 'me'; name?: string; sex: Sex; age: number; heightCm: number; weightKg: number;
  activity: Activity; goal: Goal; rateKgPerWeek: number; targetWeightKg?: number;
  plateCm: number; createdAt: number;
}
