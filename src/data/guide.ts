// Spec §7.4 + §9 content. Guide tab only (lazy chunk); the gear checklist lives in checklist.ts (the store needs it).
import type { RigKind } from '../types';

export { CHECKLIST } from './checklist';
export type { ChecklistCategory } from './checklist';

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

/** CP9d step 22: squid jigging (eging). Facts from SPECIES.md CP9-C (squid) and CP9-D (egi); colours are retailer
 *  descriptions and say so. */
export const SQUID_GUIDE: {
  title: string;
  intro: string;
  items: readonly { title: string; text: string }[];
  presets: readonly { id: string; label: string; text: string }[];
} = {
  title: 'Squid jigging (eging)',
  intro: 'Cumi-cumi and sotong on an egi: a cloth-covered shrimp-shaped jig with a lead keel and a crown of barbless spikes (kanna).',
  items: [
    {
      title: 'When',
      text: 'At night under lights: squid rise to the surface and come to light (SeaLifeBase), so fish under jetty, kelong and boat lights. Bigfin reef squid hunt the shallows at dusk and at night; by day they sit deeper, near rocks, reef or seagrass.',
    },
    { title: 'Season', text: 'Regional, approx.: squid catches peak Sep–Dec in the Karimata Strait and Nov–Dec off Bangka. No Batam data yet.' },
    {
      title: 'Shore (eging)',
      text: 'Egi 2.0–2.5 for small squid under lights, 2.5–3.5 from rocks, jetties and seagrass edges. Cast, let it sink, jerk-jerk, let it fall: squid take on the fall. Rod 8\'3"–8\'6" L–M, 2500–3000 spinning reel, PE 0.6–0.8, fluoro leader 1.5–3 号 (≈ 6–12 lb), 0.5–1.5 m.',
    },
    {
      title: 'Boat (tip-run)',
      text: 'TR egi + clip-on sinker from a drifting boat in 10–50 m. Sinker ≈ depth × 1 g, or the weight that puts the line at 45° (Yamashita). Jerk about 5 times, then stop and watch the rod tip while the drift pulls the egi sideways. Ask the boat which weight to use.',
    },
    {
      title: 'Colours (retailer descriptions, approx.)',
      text: 'Clear water or daytime: natural or blue body, gold tape. Murky water or after rain: green neon body, red tape. Night or low light: red tape (a dark silhouette) or a glow body.',
    },
    {
      title: 'Clean-up',
      text: 'Bag squid before cleaning them. Rinse the ink off the jetty or deck, and take your line and bags home.',
    },
  ],
  presets: [
    { id: 'cumi-dermaga', label: 'Cumi dari dermaga', text: 'Shore eging: 5 m, egi 2.5, PE 0.6, 10 lb fluoro 1 m.' },
    { id: 'sotong-tiprun', label: 'Sotong tip-run', text: 'Boat tip-run: 20 m, TR egi 3.5, PE 0.6, 10 lb fluoro 1.5 m.' },
  ],
};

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

export const BEER_RULES: readonly string[] = [
  'The skipper stays sober.',
  'Beers come out at the BBQ, not while fishing in a swell.',
  'One water per beer.',
  'No swimming after drinking.',
];
