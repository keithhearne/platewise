/**
 * "Brain boost" facts about supplements people take for focus and memory.
 * Each fact was checked against its source on 26 Dec 2026 and rated by how strong the human evidence is.
 * General information, not medical advice.
 */
export type Evidence = 'strong' | 'some' | 'limited' | 'none';

export const EVIDENCE: Record<Evidence, { label: string; cls: string; help: string }> = {
  strong: { label: 'Strong', cls: 'bg-mint', help: 'Backed by official guidance or many good trials' },
  some: { label: 'Some', cls: 'bg-neon', help: 'Several trials show a small effect' },
  limited: { label: 'Limited', cls: 'bg-sun', help: 'Small or few studies; not proven' },
  none: { label: 'Not supported', cls: 'bg-coral', help: 'Good trials found no benefit' },
};

export interface BrainFact {
  id: string; title: string; text: string; evidence: Evidence;
  caution?: string; source: { label: string; url: string };
}

export const BRAIN_FACTS: BrainFact[] = [
  {
    id: 'lions-mane', title: "Lion's mane mushroom", evidence: 'limited',
    text: 'In a small Japanese trial of 30 older adults with mild memory problems, lion’s mane tablets improved memory scores over 16 weeks. The gains faded within a month of stopping. It hasn’t been confirmed in larger trials yet.',
    source: { label: 'Mori et al. 2009, Phytotherapy Research', url: 'https://pubmed.ncbi.nlm.nih.gov/18844328/' },
  },
  {
    id: 'caffeine', title: 'Caffeine', evidence: 'strong',
    text: 'The best-proven brain booster: moderate amounts increase alertness and reduce sleepiness. EFSA says up to 400 mg a day (about 4 mugs of coffee) is safe for most adults, with no more than 200 mg at once.',
    caution: 'If pregnant, keep to 200 mg a day in total.',
    source: { label: 'European Food Safety Authority', url: 'https://www.efsa.europa.eu/en/topics/topic/caffeine' },
  },
  {
    id: 'theanine', title: 'Caffeine + L-theanine', evidence: 'some',
    text: 'L-theanine is an amino acid found in tea. In small trials, taking it with caffeine improved switching attention between tasks, though people didn’t feel more alert. A cup of green or black tea contains both.',
    source: { label: 'Einöther et al. 2010, Appetite', url: 'https://pubmed.ncbi.nlm.nih.gov/20079786/' },
  },
  {
    id: 'creatine', title: 'Creatine', evidence: 'some',
    text: 'Best known for muscle strength, but a 2024 review of trials found a small improvement in memory. The clearest benefit is in older adults; effects in young, healthy people are less certain.',
    source: { label: 'Xu et al. 2024, Frontiers in Nutrition', url: 'https://pubmed.ncbi.nlm.nih.gov/39070254/' },
  },
  {
    id: 'multivitamin', title: 'Daily multivitamin', evidence: 'some',
    text: 'In the large US COSMOS trials of over 5,000 older adults, a daily multivitamin slightly improved memory, roughly equal to 2 years less brain ageing. The effect was small and the trials were partly industry-funded.',
    source: { label: 'Vyas et al. 2024, American Journal of Clinical Nutrition', url: 'https://pubmed.ncbi.nlm.nih.gov/38244989/' },
  },
  {
    id: 'b12', title: 'Vitamin B12', evidence: 'strong',
    text: 'Low B12 can cause memory problems, confusion and tiredness. Topping up fixes this if you’re low, but extra B12 doesn’t boost the brain if you already get enough. Vegans and many older people are most at risk of being low.',
    source: { label: 'NHS: B12 or folate deficiency', url: 'https://www.nhs.uk/conditions/vitamin-b12-or-folate-deficiency-anaemia/' },
  },
  {
    id: 'iron', title: 'Iron', evidence: 'strong',
    text: 'Low iron is a common cause of tiredness and low energy, for example if you have heavy periods. A simple blood test from your GP shows if you’re low; taking iron you don’t need can cause stomach problems.',
    source: { label: 'NHS: iron deficiency anaemia', url: 'https://www.nhs.uk/conditions/iron-deficiency-anaemia/' },
  },
  {
    id: 'vitd', title: 'Vitamin D', evidence: 'strong',
    text: 'UK advice is for everyone to consider 10 µg a day from October to March. That’s for bones and muscles: any direct effect on brain function hasn’t been proven.',
    source: { label: 'NHS: vitamin D', url: 'https://www.nhs.uk/conditions/vitamins-and-minerals/vitamin-d/' },
  },
  {
    id: 'bacopa', title: 'Bacopa (brahmi)', evidence: 'limited',
    text: 'A herb from Ayurvedic medicine. A review of trials found slightly faster attention after 12 weeks or more, but other reviews found no clear benefit. Stomach upset is a common side effect.',
    source: { label: 'Kongkeaw et al. 2014, J Ethnopharmacology', url: 'https://pubmed.ncbi.nlm.nih.gov/24252493/' },
  },
  {
    id: 'omega3', title: 'Omega-3 fish oil capsules', evidence: 'none',
    text: 'A Cochrane review of trials in over 3,500 healthy older adults found fish oil supplements didn’t improve memory or thinking. Eating fish is still good for your heart: the NHS suggests 2 portions a week, one of them oily.',
    source: { label: 'Cochrane review, Sydenham et al. 2012', url: 'https://pubmed.ncbi.nlm.nih.gov/22696350/' },
  },
  {
    id: 'ginkgo', title: 'Ginkgo biloba', evidence: 'none',
    text: 'One of the most studied memory supplements. A trial following over 3,000 older adults for about 6 years found ginkgo didn’t prevent memory decline or dementia.',
    caution: 'Ginkgo can increase bleeding risk with blood thinners. Check with a pharmacist.',
    source: { label: 'GEM trial, DeKosky et al. 2008, JAMA', url: 'https://www.nccih.nih.gov/research/results/gems' },
  },
  {
    id: 'ashwagandha', title: 'Ashwagandha', evidence: 'limited',
    text: 'Popular for stress, but the UK Food Standards Agency is reviewing its safety in supplements after reports of possible effects on the liver and thyroid.',
    caution: 'While the review continues, the FSA advises avoiding it if pregnant or if you have a liver condition.',
    source: { label: 'Food Standards Agency', url: 'https://www.food.gov.uk/our-work/summary-of-responses-to-call-for-evidence-on-ashwagandha' },
  },
  {
    id: 'melatonin', title: 'Melatonin', evidence: 'strong',
    text: 'Often sold as a sleep aid online, but in the UK melatonin is a prescription-only medicine. Supplements sold without a prescription aren’t authorised. Good sleep is still one of the best things for focus and memory.',
    source: { label: 'NHS: melatonin', url: 'https://www.nhs.uk/medicines/melatonin/common-questions-about-melatonin/' },
  },
];

const SEEN_KEY = 'pw.brainSeen';
const POP_KEY = 'pw.brainPopDay';
const ON_KEY = 'pw.brain';
export const BRAIN_CHANGED = 'pw:brain-changed';
export const BRAIN_OPEN = 'pw:brain-open';

export const brainEnabled = () => localStorage.getItem(ON_KEY) !== 'off';
export const setBrainEnabled = (on: boolean) => { localStorage.setItem(ON_KEY, on ? 'on' : 'off'); window.dispatchEvent(new Event(BRAIN_CHANGED)); };

/** Facts unlock gradually: 3 to start, then one more each day since the profile was created. */
export function unlockedFacts(createdAt: number): BrainFact[] {
  const days = Math.max(0, Math.floor((Date.now() - createdAt) / 86_400_000));
  return BRAIN_FACTS.slice(0, Math.min(BRAIN_FACTS.length, 3 + days));
}
export const seenIds = (): string[] => JSON.parse(localStorage.getItem(SEEN_KEY) ?? '[]');
export function markSeen(ids: string[]) {
  localStorage.setItem(SEEN_KEY, JSON.stringify([...new Set([...seenIds(), ...ids])]));
  window.dispatchEvent(new Event(BRAIN_CHANGED));
}
export const openBrainPanel = (factId?: string) => window.dispatchEvent(new CustomEvent(BRAIN_OPEN, { detail: factId }));

/** Pop-up rule: at most every other day, never on the same app open as the daily quote. */
export function shouldPop(): boolean {
  const last = localStorage.getItem(POP_KEY);
  return !last || Date.now() - new Date(last).getTime() >= 2 * 86_400_000;
}
export const notePopped = () => localStorage.setItem(POP_KEY, new Date().toISOString());
