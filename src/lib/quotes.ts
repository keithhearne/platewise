/**
 * Short quotes, sayings and food facts for the app's pop-ups.
 * Quotes are kept short and credited; where a famous line is often misattributed we credit the real source.
 * Food facts are checked against NHS guidance or CoFID values.
 */
export type QuoteKind = 'athlete' | 'philosophy' | 'saying' | 'food' | 'fact';
export interface Quote { text: string; by?: string; kind: QuoteKind }

export const KIND_LABEL: Record<QuoteKind, string> = {
  athlete: 'From the athletes', philosophy: 'Food for thought', saying: 'Old saying', food: 'Food quote', fact: 'Did you know?',
};

export const QUOTES: Quote[] = [
  // Athletes and coaches
  { kind: 'athlete', text: "I've failed over and over and over again in my life. And that is why I succeed.", by: 'Michael Jordan' },
  { kind: 'athlete', text: "You miss 100% of the shots you don't take.", by: 'Wayne Gretzky' },
  { kind: 'athlete', text: 'Champions keep playing until they get it right.', by: 'Billie Jean King' },
  { kind: 'athlete', text: "Don't count the days, make the days count.", by: 'Muhammad Ali' },
  { kind: 'athlete', text: "Don't quit. Suffer now and live the rest of your life as a champion.", by: 'Muhammad Ali' },
  { kind: 'athlete', text: "Hard work beats talent when talent doesn't work hard.", by: 'Tim Notke, basketball coach' },
  { kind: 'athlete', text: "The miracle isn't that I finished. The miracle is that I had the courage to start.", by: 'John Bingham, runner' },
  { kind: 'athlete', text: 'Run when you can, walk if you have to, crawl if you must; just never give up.', by: 'Dean Karnazes' },
  { kind: 'athlete', text: 'Only the disciplined ones in life are free.', by: 'Eliud Kipchoge' },
  { kind: 'athlete', text: 'No human is limited.', by: 'Eliud Kipchoge' },
  { kind: 'athlete', text: 'A champion is defined not by their wins but by how they can recover when they fall.', by: 'Serena Williams' },
  { kind: 'athlete', text: 'Age is no barrier. It’s a limitation you put on your mind.', by: 'Jackie Joyner-Kersee' },
  { kind: 'athlete', text: 'To give anything less than your best is to sacrifice the gift.', by: 'Steve Prefontaine' },
  { kind: 'athlete', text: 'Excellence is the gradual result of always striving to do better.', by: 'Pat Riley' },
  { kind: 'athlete', text: 'Without self-discipline, success is impossible, period.', by: 'Lou Holtz' },

  // Philosophy
  { kind: 'philosophy', text: 'We suffer more often in imagination than in reality.', by: 'Seneca' },
  { kind: 'philosophy', text: 'The happiness of your life depends upon the quality of your thoughts.', by: 'Marcus Aurelius' },
  { kind: 'philosophy', text: 'We are what we repeatedly do. Excellence, then, is not an act, but a habit.', by: 'Will Durant, summing up Aristotle' },
  { kind: 'philosophy', text: 'First say to yourself what you would be; and then do what you have to do.', by: 'Epictetus' },
  { kind: 'philosophy', text: 'It does not matter how slowly you go as long as you do not stop.', by: 'Attributed to Confucius' },
  { kind: 'philosophy', text: 'The journey of a thousand miles begins with a single step.', by: 'Lao Tzu' },
  { kind: 'philosophy', text: 'He who has a why to live can bear almost any how.', by: 'Friedrich Nietzsche' },
  { kind: 'philosophy', text: 'Take care of your body. It’s the only place you have to live.', by: 'Jim Rohn' },
  { kind: 'philosophy', text: 'Knowing is not enough; we must apply.', by: 'Johann Wolfgang von Goethe' },

  // Sayings
  { kind: 'saying', text: 'Fall seven times, stand up eight.', by: 'Japanese proverb' },
  { kind: 'saying', text: 'Little by little, one travels far.', by: 'Spanish proverb' },
  { kind: 'saying', text: 'The best time to plant a tree was 20 years ago. The second best time is now.', by: 'Proverb' },
  { kind: 'saying', text: 'Hara hachi bu: eat until you are 80% full.', by: 'Okinawan saying' },
  { kind: 'saying', text: 'Hunger is the best sauce.', by: 'Proverb' },
  { kind: 'saying', text: 'Eat breakfast like a king, lunch like a prince and dinner like a pauper.', by: 'Saying' },
  { kind: 'saying', text: 'Eat an apple on going to bed, and you’ll keep the doctor from earning his bread.', by: 'Welsh saying (1866), the original “apple a day”' },
  { kind: 'saying', text: 'Rome wasn’t built in a day.', by: 'Proverb' },

  // Food quotes
  { kind: 'food', text: 'One cannot think well, love well, sleep well, if one has not dined well.', by: 'Virginia Woolf' },
  { kind: 'food', text: 'Eat food. Not too much. Mostly plants.', by: 'Michael Pollan' },
  { kind: 'food', text: 'Life is uncertain. Eat dessert first.', by: 'Ernestine Ulmer' },
  { kind: 'food', text: 'There is no sincerer love than the love of food.', by: 'George Bernard Shaw' },
  { kind: 'food', text: 'People who love to eat are always the best people.', by: 'Julia Child' },
  { kind: 'food', text: 'Ask not what you can do for your country. Ask what’s for lunch.', by: 'Orson Welles' },
  { kind: 'food', text: 'Stressed spelled backwards is desserts.', by: 'Saying' },

  // Food facts
  { kind: 'fact', text: 'Botanically, bananas are berries but strawberries are not.' },
  { kind: 'fact', text: 'Red peppers have more than twice the vitamin C of oranges, gram for gram.' },
  { kind: 'fact', text: 'Raw broccoli has more vitamin C per 100 g than an orange.' },
  { kind: 'fact', text: 'Oily fish like salmon, mackerel and sardines are among the few foods naturally rich in vitamin D.' },
  { kind: 'fact', text: 'Peanuts aren’t nuts. They’re legumes, like peas and lentils.' },
  { kind: 'fact', text: 'Cucumbers are about 96% water.' },
  { kind: 'fact', text: 'Apples float because about a quarter of their volume is air.' },
  { kind: 'fact', text: 'Humans can’t make their own vitamin C, so it has to come from food.' },
  { kind: 'fact', text: 'Vitamin C helps you absorb iron from plants, so add peppers or citrus to lentils and greens.' },
  { kind: 'fact', text: 'One portion of your 5 A Day is 80 g of fruit or veg. Fruit juice only counts once, however much you drink.' },
  { kind: 'fact', text: 'Potatoes don’t count towards your 5 A Day. Sweet potatoes do.' },
  { kind: 'fact', text: 'Most UK adults eat about 20 g of fibre a day. The recommendation is 30 g.' },
  { kind: 'fact', text: 'Frozen veg is often frozen within hours of picking, so it can be just as nutritious as fresh.' },
  { kind: 'fact', text: 'Brazil nuts are so rich in selenium that a couple a day covers what most adults need.' },
  { kind: 'fact', text: 'Canned sardines are a great source of calcium, because you eat the soft bones.' },
  { kind: 'fact', text: 'Wild carrots were purple or yellow. The orange carrot was bred in the Netherlands in the 1600s.' },
  { kind: 'fact', text: 'Properly sealed honey keeps almost indefinitely: it’s too sugary and acidic for microbes to grow.' },
  { kind: 'fact', text: '“Let food be thy medicine” is often credited to Hippocrates, but it isn’t found in his writings.' },
  { kind: 'fact', text: 'People in the UK drink around 100 million cups of tea a day.' },
];

const KEY = 'pw.quotes';
export const quotesEnabled = () => localStorage.getItem(KEY) !== 'off';
export const setQuotesEnabled = (on: boolean) => localStorage.setItem(KEY, on ? 'on' : 'off');

/** Random pick, avoiding the last few shown so repeats are rare. */
export function pickQuote(kinds?: QuoteKind[]): Quote {
  const pool = QUOTES.filter((q) => !kinds || kinds.includes(q.kind));
  const recent: string[] = JSON.parse(localStorage.getItem('pw.recentQuotes') ?? '[]');
  const fresh = pool.filter((q) => !recent.includes(q.text));
  const q = (fresh.length ? fresh : pool)[Math.floor(Math.random() * (fresh.length || pool.length))];
  localStorage.setItem('pw.recentQuotes', JSON.stringify([q.text, ...recent].slice(0, 20)));
  return q;
}

/** Fired after a meal is logged, to show a fun food fact. */
export const LOGGED_EVENT = 'pw:meal-logged';
export const announceLogged = () => window.dispatchEvent(new Event(LOGGED_EVENT));
