import type { Slot } from './types';

/**
 * Meal ideas built from the app's own foods (labels → CoFID codes), so nutrition is calculated
 * from the same data as logged meals. Grams are typical UK adult portions.
 */
export type RecipeSite = 'NHS Healthier Families' | 'BBC Good Food';
export interface MealIdea {
  id: string; name: string; slot: Slot; items: [labelId: string, grams: number][]; veg?: boolean;
  search?: string;                          // our own ideas: recipe search terms
  source?: { site: RecipeSite; url: string }; // linked recipes: the real recipe page (we only link, never copy it)
}

export const MEAL_IDEAS: MealIdea[] = [
  // Breakfast
  { id: 'yog-berries', name: 'Greek yogurt, berries & almonds', slot: 'breakfast', items: [['yogurt_greek', 170], ['blueberries', 80], ['almonds', 20]], search: 'greek yogurt berries breakfast', veg: true },
  { id: 'scrambled-toast', name: 'Scrambled eggs on wholemeal toast', slot: 'breakfast', items: [['scrambled_egg', 120], ['bread_brown', 72]], search: 'scrambled eggs on toast', veg: true },
  { id: 'porridge-banana', name: 'Porridge with banana', slot: 'breakfast', items: [['porridge', 300], ['banana', 100]], search: 'banana porridge', veg: true },
  { id: 'salmon-eggs', name: 'Salmon, boiled eggs & toast', slot: 'breakfast', items: [['boiled_egg', 100], ['salmon', 60], ['bread_brown', 36]], search: 'salmon eggs breakfast' },
  { id: 'avo-egg', name: 'Avocado toast with a boiled egg', slot: 'breakfast', items: [['avocado_toast', 140], ['boiled_egg', 50]], search: 'avocado toast egg', veg: true },
  { id: 'lighter-english', name: 'Lighter full English', slot: 'breakfast', items: [['fried_egg', 60], ['bacon', 50], ['baked_beans', 130], ['grilled_tomato', 90], ['mushrooms_fried', 60], ['bread_brown', 36]], search: 'healthy full english breakfast' },
  { id: 'muesli', name: 'Muesli with milk & strawberries', slot: 'breakfast', items: [['muesli', 60], ['milk', 150], ['strawberries', 80]], search: 'muesli strawberries', veg: true },
  { id: 'pancakes', name: 'Pancakes with banana & yogurt', slot: 'breakfast', items: [['pancakes', 120], ['banana', 100], ['yogurt_greek', 60]], search: 'banana pancakes', veg: true },
  { id: 'bagel-egg', name: 'Bagel with egg & spinach', slot: 'breakfast', items: [['bagel', 85], ['fried_egg', 60], ['spinach', 40]], search: 'breakfast bagel egg spinach', veg: true },

  // Lunch
  { id: 'chicken-wrap', name: 'Chicken & hummus wrap', slot: 'lunch', items: [['tortilla_wrap', 60], ['chicken_breast', 100], ['hummus', 50], ['salad_mixed', 40]], search: 'chicken hummus wrap' },
  { id: 'tuna-jacket', name: 'Tuna jacket potato & salad', slot: 'lunch', items: [['jacket_potato', 220], ['tuna', 80], ['salad_green', 50]], search: 'tuna jacket potato' },
  { id: 'dal-rice', name: 'Lentil dal with brown rice & spinach', slot: 'lunch', items: [['dal', 300], ['rice_brown', 150], ['spinach', 60]], search: 'lentil dal spinach', veg: true },
  { id: 'greek-chickpea', name: 'Greek salad with chickpeas & pitta', slot: 'lunch', items: [['greek_salad', 250], ['chickpeas', 120], ['pitta', 60]], search: 'greek salad chickpeas', veg: true },
  { id: 'soup-cheese', name: 'Tomato soup with cheese on toast', slot: 'lunch', items: [['soup_tomato', 400], ['bread_brown', 36], ['cheese_cheddar', 30]], search: 'tomato soup cheese toast', veg: true },
  { id: 'salmon-bowl', name: 'Salmon & avocado rice bowl', slot: 'lunch', items: [['salmon', 120], ['rice_brown', 150], ['avocado', 70], ['cucumber', 50]], search: 'salmon avocado rice bowl' },
  { id: 'falafel-plate', name: 'Falafel, hummus & salad with pitta', slot: 'lunch', items: [['falafel', 100], ['hummus', 60], ['salad_mixed', 80], ['pitta', 60]], search: 'falafel salad pitta', veg: true },
  { id: 'chicken-soup', name: 'Chicken soup & wholemeal bread', slot: 'lunch', items: [['soup_chicken', 400], ['bread_brown', 36]], search: 'chicken vegetable soup' },
  { id: 'tuna-nicoise', name: 'Tuna, egg & green bean salad', slot: 'lunch', items: [['tuna', 100], ['boiled_egg', 50], ['salad_mixed', 100], ['green_beans', 60]], search: 'tuna nicoise salad' },
  { id: 'omelette-salad', name: 'Mushroom omelette & salad', slot: 'lunch', items: [['omelette', 180], ['mushrooms', 60], ['salad_green', 80]], search: 'mushroom omelette', veg: true },
  { id: 'egg-sandwich', name: 'Egg & cress sandwich with an apple', slot: 'lunch', items: [['bread_brown', 72], ['boiled_egg', 100], ['salad_green', 20], ['apple', 150]], search: 'egg sandwich', veg: true },

  // Dinner
  { id: 'salmon-sweetpot', name: 'Salmon, sweet potato & broccoli', slot: 'dinner', items: [['salmon', 140], ['sweet_potato', 180], ['broccoli', 100]], search: 'salmon sweet potato broccoli' },
  { id: 'steak-dinner', name: 'Steak, new potatoes & green beans', slot: 'dinner', items: [['steak', 180], ['boiled_potatoes', 180], ['green_beans', 90]], search: 'steak potatoes green beans' },
  { id: 'chicken-noodles', name: 'Chicken noodle stir-fry', slot: 'dinner', items: [['stir_fry_noodles', 300], ['chicken_breast', 120]], search: 'chicken noodle stir fry' },
  { id: 'chilli-rice', name: 'Beef chilli with rice', slot: 'dinner', items: [['chilli', 300], ['rice_white', 150]], search: 'chilli con carne' },
  { id: 'bolognese', name: 'Spaghetti bolognese & side salad', slot: 'dinner', items: [['spaghetti_bolognese', 400], ['salad_green', 60]], search: 'spaghetti bolognese' },
  { id: 'roast-chicken', name: 'Roast chicken dinner', slot: 'dinner', items: [['roast_chicken', 150], ['roast_potatoes', 150], ['carrots', 80], ['peas', 80]], search: 'roast chicken dinner' },
  { id: 'tofu-stirfry', name: 'Tofu vegetable stir-fry & brown rice', slot: 'dinner', items: [['tofu', 150], ['stir_fry_veg', 200], ['rice_brown', 150]], search: 'tofu stir fry', veg: true },
  { id: 'cod-mash', name: 'Cod, peas & mash', slot: 'dinner', items: [['cod', 150], ['mashed_potato', 180], ['peas', 80]], search: 'baked cod peas mash' },
  { id: 'veg-curry', name: 'Vegetable curry & brown rice', slot: 'dinner', items: [['curry_veg', 300], ['rice_brown', 150]], search: 'vegetable curry', veg: true },
  { id: 'prawn-stirfry', name: 'Prawn stir-fry & rice', slot: 'dinner', items: [['prawns', 120], ['stir_fry_veg', 200], ['rice_brown', 150]], search: 'prawn stir fry' },
  { id: 'mackerel-pots', name: 'Mackerel, new potatoes & salad', slot: 'dinner', items: [['mackerel', 120], ['boiled_potatoes', 180], ['salad_mixed', 80]], search: 'mackerel new potatoes' },
  { id: 'salmon-greens', name: 'Salmon with broccoli & green beans', slot: 'dinner', items: [['salmon', 150], ['broccoli', 120], ['green_beans', 80]], search: 'salmon green vegetables' },
  { id: 'steak-salad', name: 'Steak, mushrooms & big salad', slot: 'dinner', items: [['steak', 180], ['mushrooms_fried', 80], ['salad_mixed', 120]], search: 'steak salad' },
  { id: 'chicken-cauli', name: 'Chicken breast, cauliflower & spinach', slot: 'dinner', items: [['chicken_breast', 160], ['cauliflower', 150], ['spinach', 80]], search: 'chicken cauliflower spinach' },
  { id: 'chicken-traybake', name: 'Chicken & roast veg traybake', slot: 'dinner', items: [['chicken_breast', 150], ['roast_veg', 200], ['couscous', 120]], search: 'chicken traybake vegetables' },

  // Snacks
  { id: 'apple-peanuts', name: 'Apple & a handful of peanuts', slot: 'snack', items: [['apple', 150], ['peanuts', 30]], search: 'healthy snack ideas', veg: true },
  { id: 'hummus-veg', name: 'Hummus & veg sticks', slot: 'snack', items: [['hummus', 60], ['cucumber', 80], ['pepper', 60]], search: 'hummus veg sticks', veg: true },
  { id: 'yog-rasp', name: 'Greek yogurt & raspberries', slot: 'snack', items: [['yogurt_greek', 150], ['raspberries', 60]], search: 'greek yogurt snack', veg: true },
  { id: 'eggs-snack', name: 'Two boiled eggs', slot: 'snack', items: [['boiled_egg', 100]], search: 'boiled eggs', veg: true },
  { id: 'cheese-crackers', name: 'Cheese, crackers & grapes', slot: 'snack', items: [['cheese_cheddar', 30], ['crackers', 24], ['grapes', 80]], search: 'cheese crackers snack', veg: true },
  { id: 'banana-almonds', name: 'Banana & almonds', slot: 'snack', items: [['banana', 100], ['almonds', 20]], search: 'banana snack', veg: true },
  { id: 'nuts-choc', name: 'Mixed nuts & dark chocolate', slot: 'snack', items: [['mixed_nuts', 30], ['dark_chocolate', 20]], search: 'nuts dark chocolate snack', veg: true },
  { id: 'fruit-yog', name: 'Fruit salad & yogurt', slot: 'snack', items: [['fruit_salad', 200], ['yogurt_greek', 80]], search: 'fruit salad yogurt', veg: true },
  { id: 'smoothie', name: 'Fruit smoothie', slot: 'snack', items: [['smoothie', 300]], search: 'fruit smoothie', veg: true },
];


/** Real recipes we link to (links checked 26 Dec 2026). Items are our own CoFID estimate of one adult serving, not the site's figures. */
export const LINKED_RECIPES: MealIdea[] = [
  { id: 'n-banana-and-raspberry-porridge', name: 'Creamy banana porridge with raspberries', slot: 'breakfast', items: [['porridge', 250], ['banana', 50], ['raspberries', 40]], veg: true, source: { site: 'NHS Healthier Families', url: 'https://www.nhs.uk/healthier-families/recipes/banana-and-raspberry-porridge/' } },
  { id: 'n-easy-overnight-oats', name: 'Easy overnight oats', slot: 'breakfast', items: [['porridge', 250], ['yogurt_greek', 50], ['blueberries', 50]], veg: true, source: { site: 'NHS Healthier Families', url: 'https://www.nhs.uk/healthier-families/recipes/easy-overnight-oats/' } },
  { id: 'n-healthier-full-english-breakfast', name: 'Healthier full English breakfast', slot: 'breakfast', items: [['boiled_egg', 50], ['bacon', 25], ['baked_beans', 100], ['grilled_tomato', 90], ['mushrooms', 50], ['bread_brown', 36]], source: { site: 'NHS Healthier Families', url: 'https://www.nhs.uk/healthier-families/recipes/healthier-full-english-breakfast/' } },
  { id: 'n-super-scrambled-eggs', name: 'Super scrambled eggs', slot: 'breakfast', items: [['scrambled_egg', 120], ['bread_brown', 36], ['tomato', 85]], veg: true, source: { site: 'NHS Healthier Families', url: 'https://www.nhs.uk/healthier-families/recipes/super-scrambled-eggs/' } },
  { id: 'n-healthy-beans-on-toast', name: 'Brainy beans on toast', slot: 'breakfast', items: [['baked_beans', 200], ['bread_brown', 72]], veg: true, source: { site: 'NHS Healthier Families', url: 'https://www.nhs.uk/healthier-families/recipes/healthy-beans-on-toast/' } },
  { id: 'n-porridge-with-yoghurt-and-berries', name: 'Porridge with yoghurt and berries', slot: 'breakfast', items: [['porridge', 250], ['yogurt_greek', 60], ['strawberries', 50]], veg: true, source: { site: 'NHS Healthier Families', url: 'https://www.nhs.uk/healthier-families/recipes/porridge-with-yoghurt-and-berries/' } },
  { id: 'n-vegetable-omelettes', name: 'Traffic light omelettes', slot: 'lunch', items: [['omelette', 150], ['pepper', 40], ['mushrooms', 40]], veg: true, source: { site: 'NHS Healthier Families', url: 'https://www.nhs.uk/healthier-families/recipes/vegetable-omelettes/' } },
  { id: 'n-kedgeree-with-a-kick', name: 'Kedgeree with a kick', slot: 'lunch', items: [['rice_brown', 150], ['cod', 100], ['boiled_egg', 50], ['peas', 40]], source: { site: 'NHS Healthier Families', url: 'https://www.nhs.uk/healthier-families/recipes/kedgeree-with-a-kick/' } },
  { id: 'n-greek-salad', name: 'Greek-style salad', slot: 'lunch', items: [['greek_salad', 250], ['pitta', 60]], veg: true, source: { site: 'NHS Healthier Families', url: 'https://www.nhs.uk/healthier-families/recipes/greek-salad/' } },
  { id: 'n-easy-vegetable-soup', name: 'Classic vegetable soup', slot: 'lunch', items: [['soup_veg', 400], ['bread_brown', 36]], veg: true, source: { site: 'NHS Healthier Families', url: 'https://www.nhs.uk/healthier-families/recipes/easy-vegetable-soup/' } },
  { id: 'n-tuna-and-bean-salad', name: 'Tuna and bean salad', slot: 'lunch', items: [['tuna', 80], ['chickpeas', 80], ['salad_mixed', 80]], source: { site: 'NHS Healthier Families', url: 'https://www.nhs.uk/healthier-families/recipes/tuna-and-bean-salad/' } },
  { id: 'n-chicken-and-tomato-jacket-potato', name: 'Chicken and tomato jacket potato', slot: 'lunch', items: [['jacket_potato', 220], ['chicken_breast', 70], ['tomato', 85]], source: { site: 'NHS Healthier Families', url: 'https://www.nhs.uk/healthier-families/recipes/chicken-and-tomato-jacket-potato/' } },
  { id: 'n-falafels', name: 'Falafel', slot: 'lunch', items: [['falafel', 100], ['pitta', 60], ['salad_mixed', 60], ['hummus', 30]], veg: true, source: { site: 'NHS Healthier Families', url: 'https://www.nhs.uk/healthier-families/recipes/falafels/' } },
  { id: 'n-vegetable-and-lentil-soup', name: 'Hearty vegetable and lentil soup', slot: 'lunch', items: [['soup_veg', 300], ['dal', 100], ['bread_brown', 36]], veg: true, source: { site: 'NHS Healthier Families', url: 'https://www.nhs.uk/healthier-families/recipes/vegetable-and-lentil-soup/' } },
  { id: 'n-spicy-chicken-and-salad-wrap', name: 'Spicy chicken and salad wrap', slot: 'lunch', items: [['tortilla_wrap', 60], ['chicken_breast', 80], ['salad_mixed', 50]], source: { site: 'NHS Healthier Families', url: 'https://www.nhs.uk/healthier-families/recipes/spicy-chicken-and-salad-wrap/' } },
  { id: 'n-shakshuka', name: 'Egg shakshuka', slot: 'lunch', items: [['fried_egg', 120], ['tomato', 170], ['pepper', 80], ['bread_brown', 36]], veg: true, source: { site: 'NHS Healthier Families', url: 'https://www.nhs.uk/healthier-families/recipes/shakshuka/' } },
  { id: 'n-kicking-prawn-salad', name: 'Kicking prawn salad', slot: 'lunch', items: [['prawns', 100], ['salad_mixed', 100], ['avocado', 35]], source: { site: 'NHS Healthier Families', url: 'https://www.nhs.uk/healthier-families/recipes/kicking-prawn-salad/' } },
  { id: 'n-panjabi-dhal', name: 'Panjabi dhal', slot: 'dinner', items: [['dal', 300], ['rice_brown', 120]], veg: true, source: { site: 'NHS Healthier Families', url: 'https://www.nhs.uk/healthier-families/recipes/panjabi-dhal/' } },
  { id: 'n-chilli-con-carne', name: 'Chilli con carne', slot: 'dinner', items: [['chilli', 300], ['rice_brown', 150]], source: { site: 'NHS Healthier Families', url: 'https://www.nhs.uk/healthier-families/recipes/chilli-con-carne/' } },
  { id: 'n-easy-spaghetti-bolognese', name: 'Spaghetti bolognese', slot: 'dinner', items: [['spaghetti_bolognese', 400]], source: { site: 'NHS Healthier Families', url: 'https://www.nhs.uk/healthier-families/recipes/easy-spaghetti-bolognese/' } },
  { id: 'n-pesto-and-parmesan-salmon', name: 'Pesto and parmesan salmon', slot: 'dinner', items: [['salmon', 130], ['boiled_potatoes', 150], ['green_beans', 80]], source: { site: 'NHS Healthier Families', url: 'https://www.nhs.uk/healthier-families/recipes/pesto-and-parmesan-salmon/' } },
  { id: 'n-salmon-and-broccoli-pasta', name: 'Salmon and broccoli pasta', slot: 'dinner', items: [['pasta_plain', 200], ['salmon', 80], ['broccoli', 80]], source: { site: 'NHS Healthier Families', url: 'https://www.nhs.uk/healthier-families/recipes/salmon-and-broccoli-pasta/' } },
  { id: 'n-chicken-jalfrezi', name: 'Chicken jalfrezi', slot: 'dinner', items: [['curry_chicken', 250], ['rice_brown', 125]], source: { site: 'NHS Healthier Families', url: 'https://www.nhs.uk/healthier-families/recipes/chicken-jalfrezi/' } },
  { id: 'n-tasty-vegetarian-chilli', name: 'Tasty vegetarian chilli', slot: 'dinner', items: [['chickpeas', 120], ['tomato', 150], ['pepper', 60], ['rice_brown', 150]], veg: true, source: { site: 'NHS Healthier Families', url: 'https://www.nhs.uk/healthier-families/recipes/tasty-vegetarian-chilli/' } },
  { id: 'n-turkey-stir-fry', name: 'Turkey stir-fry', slot: 'dinner', items: [['chicken_breast', 120], ['stir_fry_veg', 200], ['rice_brown', 120]], source: { site: 'NHS Healthier Families', url: 'https://www.nhs.uk/healthier-families/recipes/turkey-stir-fry/' } },
  { id: 'n-roast-chicken-breast-with-peppers', name: 'Roast chicken breast with peppers', slot: 'dinner', items: [['chicken_breast', 150], ['pepper', 100], ['boiled_potatoes', 150]], source: { site: 'NHS Healthier Families', url: 'https://www.nhs.uk/healthier-families/recipes/roast-chicken-breast-with-peppers/' } },
  { id: 'n-classic-cottage-pie', name: 'Classic cottage pie', slot: 'dinner', items: [['shepherds_pie', 350], ['peas', 80]], source: { site: 'NHS Healthier Families', url: 'https://www.nhs.uk/healthier-families/recipes/classic-cottage-pie/' } },
  { id: 'n-cheese-and-tomato-grilled-fish', name: 'Cheese and tomato grilled fish', slot: 'dinner', items: [['cod', 140], ['cheese_cheddar', 15], ['tomato', 85], ['boiled_potatoes', 150], ['peas', 60]], source: { site: 'NHS Healthier Families', url: 'https://www.nhs.uk/healthier-families/recipes/cheese-and-tomato-grilled-fish/' } },
  { id: 'n-caribbean-tofu-and-sweet-potato-curry-with-rice-and-peas', name: 'Caribbean tofu & sweet potato curry', slot: 'dinner', items: [['tofu', 100], ['sweet_potato', 120], ['curry_veg', 150], ['rice_brown', 120]], veg: true, source: { site: 'NHS Healthier Families', url: 'https://www.nhs.uk/healthier-families/recipes/caribbean-tofu-and-sweet-potato-curry-with-rice-and-peas/' } },
  { id: 'n-kidney-bean-rajma-curry', name: 'Simple rajma curry', slot: 'dinner', items: [['curry_veg', 250], ['chickpeas', 80], ['rice_brown', 150]], veg: true, source: { site: 'NHS Healthier Families', url: 'https://www.nhs.uk/healthier-families/recipes/kidney-bean-rajma-curry/' } },
  { id: 'n-greek-yoghurt-and-raspberry-chill', name: 'Greek yoghurt and raspberry chill', slot: 'snack', items: [['yogurt_greek', 120], ['raspberries', 60]], veg: true, source: { site: 'NHS Healthier Families', url: 'https://www.nhs.uk/healthier-families/recipes/greek-yoghurt-and-raspberry-chill/' } },
  { id: 'n-creamy-hummus-dip-with-pitta-bread-and-vegetable-sticks', name: 'Hummus dip with pitta and veg sticks', slot: 'snack', items: [['hummus', 50], ['pitta', 30], ['carrots', 50], ['cucumber', 50]], veg: true, source: { site: 'NHS Healthier Families', url: 'https://www.nhs.uk/healthier-families/recipes/creamy-hummus-dip-with-pitta-bread-and-vegetable-sticks/' } },
  { id: 'n-breakfast-fruit-salad', name: 'Breakfast fruit salad', slot: 'snack', items: [['fruit_salad', 200], ['yogurt_greek', 50]], veg: true, source: { site: 'NHS Healthier Families', url: 'https://www.nhs.uk/healthier-families/recipes/breakfast-fruit-salad/' } },
  { id: 'b-healthy-porridge-bowl', name: 'Healthy porridge bowl', slot: 'breakfast', items: [['porridge', 250], ['banana', 50], ['blueberries', 40], ['almonds', 10]], veg: true, source: { site: 'BBC Good Food', url: 'https://www.bbcgoodfood.com/recipes/healthy-porridge-bowl' } },
  { id: 'b-healthy-pesto-eggs-on-toast', name: 'Healthy pesto eggs on toast', slot: 'breakfast', items: [['fried_egg', 100], ['bread_brown', 72], ['spinach', 30]], veg: true, source: { site: 'BBC Good Food', url: 'https://www.bbcgoodfood.com/recipes/healthy-pesto-eggs-on-toast' } },
  { id: 'b-healthy-pancakes', name: 'Healthy pancakes', slot: 'breakfast', items: [['pancakes', 120], ['blueberries', 60], ['yogurt_greek', 50]], veg: true, source: { site: 'BBC Good Food', url: 'https://www.bbcgoodfood.com/recipes/healthy-pancakes' } },
  { id: 'b-skinny-pepper-tomato-ham-omelette', name: 'Healthy pepper, tomato & ham omelette', slot: 'breakfast', items: [['omelette', 150], ['ham', 25], ['pepper', 40], ['tomato', 40]], source: { site: 'BBC Good Food', url: 'https://www.bbcgoodfood.com/recipes/skinny-pepper-tomato-ham-omelette' } },
  { id: 'b-healthy-salad-nicoise', name: 'Healthy salad Niçoise', slot: 'lunch', items: [['tuna', 80], ['boiled_egg', 50], ['boiled_potatoes', 100], ['green_beans', 60], ['salad_green', 50]], source: { site: 'BBC Good Food', url: 'https://www.bbcgoodfood.com/recipes/healthy-salad-nicoise' } },
  { id: 'b-healthy-salmon-bowl', name: 'Healthy salmon bowl', slot: 'lunch', items: [['salmon', 120], ['rice_brown', 120], ['avocado', 50], ['cucumber', 50]], source: { site: 'BBC Good Food', url: 'https://www.bbcgoodfood.com/recipes/healthy-salmon-bowl' } },
  { id: 'b-superhealthy-salmon-salad', name: 'Superhealthy salmon salad', slot: 'lunch', items: [['salmon', 120], ['salad_mixed', 120], ['avocado', 35]], source: { site: 'BBC Good Food', url: 'https://www.bbcgoodfood.com/recipes/superhealthy-salmon-salad' } },
  { id: 'b-skinny-chicken-caesar-salad', name: 'Low-fat chicken caesar salad', slot: 'lunch', items: [['chicken_breast', 120], ['salad_green', 100], ['bread_brown', 20]], source: { site: 'BBC Good Food', url: 'https://www.bbcgoodfood.com/recipes/skinny-chicken-caesar-salad' } },
  { id: 'b-healthy-chicken-burritos', name: 'Healthy chicken burritos', slot: 'lunch', items: [['tortilla_wrap', 60], ['chicken_breast', 100], ['rice_brown', 80], ['chickpeas', 50], ['salad_mixed', 30]], source: { site: 'BBC Good Food', url: 'https://www.bbcgoodfood.com/recipes/healthy-chicken-burritos' } },
  { id: 'b-healthy-pumpkin-soup', name: 'Healthy pumpkin soup', slot: 'lunch', items: [['soup_veg', 400], ['bread_brown', 36]], veg: true, source: { site: 'BBC Good Food', url: 'https://www.bbcgoodfood.com/recipes/healthy-pumpkin-soup' } },
  { id: 'b-healthy-chicken-stir-fry', name: 'Healthy chicken stir-fry', slot: 'dinner', items: [['chicken_breast', 120], ['stir_fry_veg', 200], ['rice_brown', 120]], source: { site: 'BBC Good Food', url: 'https://www.bbcgoodfood.com/recipes/healthy-chicken-stir-fry' } },
  { id: 'b-healthy-tikka-masala', name: 'Healthy tikka masala', slot: 'dinner', items: [['curry_chicken', 250], ['rice_brown', 125]], source: { site: 'BBC Good Food', url: 'https://www.bbcgoodfood.com/recipes/healthy-tikka-masala' } },
  { id: 'b-healthy-chicken-pad-thai', name: 'Healthy pad Thai', slot: 'dinner', items: [['stir_fry_noodles', 300], ['chicken_breast', 80]], source: { site: 'BBC Good Food', url: 'https://www.bbcgoodfood.com/recipes/healthy-chicken-pad-thai' } },
  { id: 'b-healthy-lasagne', name: 'Healthy lasagne', slot: 'dinner', items: [['lasagne', 350], ['salad_green', 60]], source: { site: 'BBC Good Food', url: 'https://www.bbcgoodfood.com/recipes/healthy-lasagne' } },
  { id: 'b-superhealthy-salmon-burgers', name: 'Superhealthy salmon burgers', slot: 'dinner', items: [['salmon', 130], ['bread_brown', 50], ['salad_mixed', 60]], source: { site: 'BBC Good Food', url: 'https://www.bbcgoodfood.com/recipes/superhealthy-salmon-burgers' } },
  { id: 'b-healthy-fish-korma', name: 'Healthy fish korma', slot: 'dinner', items: [['cod', 140], ['rice_brown', 150], ['spinach', 50], ['yogurt_greek', 40]], source: { site: 'BBC Good Food', url: 'https://www.bbcgoodfood.com/recipes/healthy-fish-korma' } },
  { id: 'b-healthy-roast-dinner', name: 'Healthy roast dinner', slot: 'dinner', items: [['roast_chicken', 130], ['roast_potatoes', 120], ['carrots', 80], ['broccoli', 80]], source: { site: 'BBC Good Food', url: 'https://www.bbcgoodfood.com/recipes/healthy-roast-dinner' } },
  { id: 'b-healthy-beef-chow-mein', name: 'Healthy beef chow mein', slot: 'dinner', items: [['stir_fry_noodles', 250], ['steak', 90]], source: { site: 'BBC Good Food', url: 'https://www.bbcgoodfood.com/recipes/healthy-beef-chow-mein' } },
  { id: 'b-healthy-tuna-pasta', name: 'Healthy tuna pasta', slot: 'dinner', items: [['pasta_tomato', 300], ['tuna', 60]], source: { site: 'BBC Good Food', url: 'https://www.bbcgoodfood.com/recipes/healthy-tuna-pasta' } },
  { id: 'b-superhealthy-singapore-noodles', name: 'Superhealthy Singapore noodles', slot: 'dinner', items: [['stir_fry_noodles', 250], ['prawns', 60], ['chicken_breast', 50]], source: { site: 'BBC Good Food', url: 'https://www.bbcgoodfood.com/recipes/superhealthy-singapore-noodles' } },
  { id: 'b-healthy-fish-chips-tartare-sauce', name: 'Healthy fish & chips with tartare sauce', slot: 'dinner', items: [['cod', 150], ['roast_potatoes', 180], ['peas', 80]], source: { site: 'BBC Good Food', url: 'https://www.bbcgoodfood.com/recipes/healthy-fish-chips-tartare-sauce' } },
  { id: 'b-healthy-veggie-platter', name: 'Healthy veggie platter', slot: 'snack', items: [['hummus', 50], ['carrots', 60], ['cucumber', 60], ['pepper', 60]], veg: true, source: { site: 'BBC Good Food', url: 'https://www.bbcgoodfood.com/recipes/healthy-veggie-platter' } },
];

/** Best guess at which meal is next from the clock. */
export function guessSlot(d = new Date()): Slot {
  const h = d.getHours() + d.getMinutes() / 60;
  if (h >= 4 && h < 10.5) return 'breakfast';
  if (h >= 10.5 && h < 14.5) return 'lunch';
  if (h >= 14.5 && h < 17) return 'snack';
  if (h >= 17 && h < 21.5) return 'dinner';
  return 'snack';
}

export type Focus = 'foryou' | 'protein' | 'carbs' | 'lowcarb' | 'fatprotein' | 'fibre' | 'light';
export const FOCUSES: { id: Focus; label: string; hint: string }[] = [
  { id: 'foryou', label: 'For you', hint: 'Fits your calories left and your nutrient gaps' },
  { id: 'protein', label: 'High protein', hint: 'Most protein per meal' },
  { id: 'carbs', label: 'Carb-rich energy', hint: 'Good before training or a busy day' },
  { id: 'lowcarb', label: 'Lower carb', hint: 'Under 30 g carbs, protein first' },
  { id: 'fatprotein', label: 'Fats & protein', hint: 'Healthy fats with protein, keeps you full' },
  { id: 'fibre', label: 'High fibre', hint: 'Most fibre per meal' },
  { id: 'light', label: 'Lighter', hint: 'Under 450 kcal (250 for snacks)' },
];
