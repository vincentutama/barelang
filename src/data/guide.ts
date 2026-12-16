// Spec §7.4 + §9 content.
import type { RigKind } from '../types';

export interface GuideSetup {
  id: string;
  title: string;
  lure: string;
  line: string;
  targets: string;
  tip: string;
  rigKind: RigKind;
  /** Preset loaded by "Open in designer" (PRESETS or EXTRA_PRESETS). */
  presetId: string;
}

export const SETUPS: readonly GuideSetup[] = [
  {
    id: 'slow-pitch',
    title: 'Slow pitch jig',
    lure: '60–150 g leaf or flat-side jig, glow belly, twin assist hooks up front.',
    line: 'PE 1–2, fluoro leader 30–40 lb.',
    targets: 'Kerapu, kakap merah, jenahak.',
    tip: 'Short ½–1 crank lifts near the bottom; most hits come as the jig flutters down.',
    rigKind: 'slowPitch',
    presetId: 'spj-reef',
  },
  {
    id: 'speed-jig',
    title: 'Speed jig',
    lure: '40–100 g slim metal jig, silver-blue or pink-silver.',
    line: 'PE 1.5–3, leader 40–60 lb, short wire for tenggiri.',
    targets: 'Talang, tenggiri, GT, alu-alu.',
    tip: 'Fast one-pitch jerks from the bottom up; jig where the sonar marks bait.',
    rigKind: 'speedJig',
    presetId: 'talang-speed',
  },
  {
    id: 'micro-jig',
    title: 'Micro jig',
    lure: '10–40 g, glow or gold, assist hook plus tail treble.',
    line: 'PE 0.6–1, leader 16–20 lb.',
    targets: 'Mixed bag: kerapu, kerisi, selar, small kakap and trevally.',
    tip: 'Fast, short twitches just off the bottom; best on slack tide over shallow reef.',
    rigKind: 'microJig',
    presetId: 'micro-mixed',
  },
  {
    id: 'inchiku',
    title: 'Inchiku / tai rubber',
    lure: '60–120 g head with a rubber skirt, tipped with prawn or squid.',
    line: 'PE 1–1.5, leader 25–30 lb.',
    targets: 'Kakap merah, kerapu, gerut-gerut.',
    tip: "Slow, steady wind 5–10 m up, then drop again; don't strike on taps, keep winding.",
    rigKind: 'inchiku',
    presetId: 'inchiku-reef',
  },
  {
    id: 'bottom-bait',
    title: 'Bottom bait rig',
    lure: 'Live udang, sotong strip, cut selar or tamban. 2-hook paternoster, circle 3/0–5/0, 3–8 oz sinker to suit the current.',
    line: 'PE 2–4, fluoro leader 50 lb.',
    targets: 'Kerapu, kakap merah, jenahak, kaci.',
    tip: 'Anchor up-current of the reef or bridge pillars and keep the sinker just ticking the bottom.',
    rigKind: 'paternoster',
    presetId: 'kerapu-reef',
  },
  {
    id: 'live-bait',
    title: 'Live bait drift',
    lure: 'Live selar or tamban caught on a sabiki rig. Single 4/0–6/0 hook, float or free-line.',
    line: 'Leader 50–60 lb.',
    targets: 'Tenggiri, talang, GT, cobia.',
    tip: 'Drift it back over bait schools and give a 2-second drop-back before setting the hook.',
    rigKind: 'float',
    presetId: 'tenggiri-live',
  },
];

export const BITE_STEPS: readonly { title: string; text: string }[] = [
  { title: 'Drop', text: 'Free-spool to the bottom, then wind 1–2 turns.' },
  { title: 'Wait', text: 'Keep the line tight; taps are a fish testing the bait.' },
  { title: 'Wind', text: 'Circle hooks set themselves, so wind steadily as the rod loads.' },
  { title: 'Lift', text: 'Pull a kerapu up 3–5 m fast, before it gets into a reef hole.' },
];

export const TIPS: readonly { title: string; text: string }[] = [
  { title: 'Pick the weight', text: 'Use the lightest sinker or jig that still holds bottom near vertical in the current.' },
  { title: 'Pick the colour', text: 'Murky or green water: glow, pink, orange-gold, chartreuse. Clear water: silver, sardine blue. Dawn, dusk or deep: full glow.' },
  { title: 'Pick the time', text: 'Fish the tide change and the first hour of the run.' },
  {
    title: 'North monsoon (Dec–Mar)',
    text: 'Go out in calm windows, fish the lee side of islands, and check the BMKG marine forecast.',
  },
];

export interface ChecklistCategory {
  id: string;
  title: string;
  items: { id: string; label: string }[];
}

export const CHECKLIST: readonly ChecklistCategory[] = [
  {
    id: 'fishing',
    title: 'Fishing gear',
    items: [
      { id: 'fishing-jig-rod', label: 'Jigging rod + reel' },
      { id: 'fishing-bottom-rod', label: 'Bottom rod + reel' },
      { id: 'fishing-jig-box', label: 'Jig box' },
      { id: 'fishing-leaders', label: 'Leader spools (20/40/60 lb + wire)' },
      { id: 'fishing-terminal', label: 'Terminal tackle (circle hooks, swivels, 3–8 oz sinkers, sabiki)' },
      { id: 'fishing-tools', label: 'Tools (pliers, braid scissors, lip grip, landing net)' },
    ],
  },
  {
    id: 'bait',
    title: 'Bait & catch',
    items: [
      { id: 'bait-udang', label: 'Live udang with an aerator' },
      { id: 'bait-frozen', label: 'Frozen sotong and selar' },
      { id: 'bait-knife', label: 'Knife + cutting board' },
      { id: 'bait-cooler', label: '50 L fish cooler with ice slurry' },
      { id: 'bait-ikejime', label: 'Ikejime spike' },
      { id: 'bait-bags', label: 'Zip bags + rags' },
    ],
  },
  {
    id: 'bbq',
    title: 'BBQ',
    items: [
      { id: 'bbq-grill', label: 'Portable grill (charcoal on the beach, gas burner on board)' },
      { id: 'bbq-charcoal', label: 'Coconut-shell charcoal + fire starter' },
      { id: 'bbq-tools', label: 'Tongs, fish basket, foil' },
      { id: 'bbq-seasoning', label: 'Seasoning (lime, garlic, salt, kecap manis, sambal)' },
      { id: 'bbq-rice', label: 'Rice + plates' },
      { id: 'bbq-extinguisher', label: 'Fire extinguisher or water bucket beside the grill' },
    ],
  },
  {
    id: 'drinks',
    title: 'Beer & drinks',
    items: [
      { id: 'drinks-cooler', label: '40 L drinks cooler' },
      { id: 'drinks-ice', label: 'Ice (about 2 bags per cooler)' },
      { id: 'drinks-beer', label: 'Beer (4–6 cans per drinker)' },
      { id: 'drinks-water', label: 'Drinking water (3 L per person minimum)' },
      { id: 'drinks-isotonic', label: 'Isotonic or coconut water' },
      { id: 'drinks-opener', label: 'Opener + trash bags' },
    ],
  },
  {
    id: 'safety',
    title: 'Sun & safety',
    items: [
      { id: 'safety-lifejackets', label: 'Life jackets for everyone' },
      { id: 'safety-sun', label: 'SPF 50, hat, buff, UPF shirt' },
      { id: 'safety-sunglasses', label: 'Polarised sunglasses' },
      { id: 'safety-rain', label: 'Rain jacket' },
      { id: 'safety-firstaid', label: 'First aid kit (antiseptic, seasick pills, hook-out tool)' },
      { id: 'safety-phone', label: 'Phone in a dry bag + power bank + torch' },
    ],
  },
  {
    id: 'comfort',
    title: 'Food & comfort',
    items: [
      { id: 'comfort-meals', label: 'Breakfast + lunch' },
      { id: 'comfort-snacks', label: 'Snacks' },
      { id: 'comfort-towel', label: 'Towel + dry clothes' },
      { id: 'comfort-repellent', label: 'Insect repellent' },
      { id: 'comfort-toilet', label: 'Toilet paper + wet wipes' },
      { id: 'comfort-cash', label: 'Cash (fuel, ice, parking, boatman tip)' },
    ],
  },
];

export const BEER_RULES: readonly string[] = [
  'The skipper stays sober.',
  'Beers come out at the BBQ, not while fishing in a swell.',
  'One water per beer.',
  'No swimming after drinking.',
];
