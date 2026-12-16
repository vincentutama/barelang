// Know-and-release page facts (SPECIES.md CP9-B / CP9-C). Lazy: only in the release chunk (fish/release.ts, CP9e E1),
// loaded by release pages and after the list has painted.
import type { Lookalike, SpeciesInfo, Status } from './species-info';

/** Fish-tab facts of a release species: no typical catch, fishing or rig text; status, safety and release instead. */
export interface ReleaseInfo {
  id: string;
  family: string;
  names: SpeciesInfo['names'];
  namesNote?: string;
  maxCm: number;
  maxKg: number | null;
  maxNote?: string;
  depthM?: [number, number];
  habitat: string;
  idFeatures: string;
  behaviour?: string;
  status: Status;
  safety: string;
  release: string;
  risks: SpeciesInfo['risks'];
  sources: SpeciesInfo['sources'];
  lookalikes?: Lookalike[];
  sciNote?: string;
}

const W = (page: string, label: string) => ({ label: `Wikipedia: ${label}`, url: `https://en.wikipedia.org/wiki/${page}` });
const FB = (sci: string) => ({ label: `FishBase: ${sci}`, url: `https://www.fishbase.se/summary/${sci.replace(' ', '-')}.html` });
const TAF_RAYS = { label: 'talkaboutfish.com (ray names by country)', url: 'https://www.talkaboutfish.com/' };
const EJS = {
  label: 'Ng et al. 2015, Fishes of the Eastern Johor Strait',
  url: 'https://www.science.nus.edu.sg/wp-content/uploads/sites/11/2024/05/S31rbz303-337.pdf',
};
const KEPMEN = {
  label: 'KEPMEN-KP No. 1/2021: protected fish species of Indonesia',
  url: 'https://emancing.kkp.go.id/assets/aturan/KEPMEN%20NO%201%20TAHUN%202021%20TENTANG%20JENIS%20IKAN%20YG%20DILINDUNGI.pdf',
};
const NOAA = {
  label: 'NOAA 2025: safe handling and release guidance (rays)',
  url: 'https://www.fisheries.noaa.gov/s3/2025-09/giant-manta-ray-shoreline-shark-angler-guidance.pdf',
};
const MONGA = { label: 'Mongabay 2019: pari kekeh and pari kikir', url: 'https://mongabay.co.id/2019/10/09/pari-kekeh-dan-pari-kikir-kini-terancam-langka/' };
const SGP = { label: 'Singapore port trade study 2022 (JCU)', url: 'https://researchonline.jcu.edu.au/78230/' };

const LOCAL = 'Not protected in Indonesia (KEPMEN-KP 1/2021 list).';
const LOCAL_CITES = 'Not protected in Indonesia (KEPMEN-KP 1/2021 list). CITES Appendix II: international trade needs permits.';
const st = (iucn: Status['iucn'], year: number, cites?: 'II'): Status =>
  cites ? { iucn, year, cites, local: LOCAL_CITES, checked: '2026-12' } : { iucn, year, local: LOCAL, checked: '2026-12' };

const SAFETY_STINGRAY =
  'The tail carries one or more venomous, serrated spines. Keep hands and feet away from the tail; never hold it or stand on it. A sting needs medical care.';
const SAFETY_WEDGE = "No sting (FishBase: harmless), but a strong body and rough skin: don't lift it by the snout or the tail.";
const RELEASE =
  "Keep it in the water: don't drag it onto the beach, jetty or deck. Keep the mouth and gills under water. Release it quickly, with no photo session. Use a dehooker; if that is dangerous, cut the leader close to the hook.";

export const RELEASE_INFO: Readonly<Record<string, ReleaseInfo>> = {
  'bluespotted-ribbontail-ray': {
    id: 'bluespotted-ribbontail-ray',
    family: 'Dasyatidae (stingrays)',
    names: [
      { name: 'pari totol', region: 'ID' },
      { name: 'pari kembang', region: 'ID' },
      { name: 'ikan pari karang', region: 'MY' },
    ],
    maxCm: 70,
    maxKg: null,
    maxNote: 'total length; disc to 35 cm wide',
    depthM: [0, 20],
    habitat: 'Coral reefs. Recorded in the eastern Johor Strait (Chek Jawa), next to Batam.',
    idFeatures:
      'Oval disc with large bright blue spots; blue stripes along the sides of the tail; a broad fin fold under the tail to the tip. The sting sits further back on the tail than in most stingrays.',
    behaviour:
      'Groups move into shallow sand on the rising tide to feed on molluscs, worms, shrimps and crabs, and go back to caves and ledges on the falling tide; rarely buried.',
    status: st('LC', 2020),
    safety: `${SAFETY_STINGRAY} FishBase lists it as venomous.`,
    release: RELEASE,
    risks: { spines: 'venomous' },
    sources: [FB('Taeniura lymma'), W('Bluespotted_ribbontail_ray', 'Bluespotted ribbontail ray'), EJS, TAF_RAYS, KEPMEN, NOAA],
    lookalikes: [
      { id: 'bluespotted-maskray', name: 'Bluespotted maskray', tell: 'Angular disc, a dark mask over the eyes, smaller spots and no blue tail stripes.' },
    ],
  },
  'bluespotted-maskray': {
    id: 'bluespotted-maskray',
    family: 'Dasyatidae (stingrays)',
    names: [
      { name: 'pari mingki', region: 'ID', uncertain: true },
      { name: 'pari kodok', region: 'ID', uncertain: true },
      { name: 'pari blentik', region: 'ID', uncertain: true },
      { name: 'kiampau', region: 'MY', uncertain: true },
      { name: 'pari lalat', region: 'MY', uncertain: true },
    ],
    namesNote: 'Names listed under the old name Neotrygon kuhlii.',
    maxCm: 38,
    maxKg: null,
    maxNote: 'disc width',
    depthM: [0, 100],
    habitat: 'Inshore, probably shallower than 100 m. "A common species" in the eastern Johor Strait (as N. kuhlii), next to Batam.',
    idFeatures:
      'Disc much broader than long with abruptly angular wing tips; a mask-like dark band over the eyes; moderate blue spots mixed with dark peppery spots; dusky tail fold with a darker edge.',
    behaviour: 'One pup per litter.',
    status: st('LC', 2020),
    safety: SAFETY_STINGRAY,
    release: RELEASE,
    risks: { spines: 'venomous' },
    sources: [FB('Neotrygon orientalis'), W('Neotrygon_orientalis', 'Neotrygon orientalis'), EJS, TAF_RAYS, KEPMEN, NOAA],
    sciNote:
      'Formerly Neotrygon kuhlii; the true N. kuhlii does not occur here. The Malacca Strait form N. malaccensis is told apart only by DNA.',
    lookalikes: [
      { id: 'bluespotted-ribbontail-ray', name: 'Bluespotted ribbontail ray', tell: 'Oval disc, large spots and blue stripes on the tail.' },
    ],
  },
  'whitespotted-whipray': {
    id: 'whitespotted-whipray',
    family: 'Dasyatidae (stingrays)',
    names: [
      { name: 'pari bintang', region: 'ID', uncertain: true },
      { name: 'ikan pari bintik putih', region: 'MY' },
    ],
    maxCm: 200,
    maxKg: null,
    maxNote: 'total length',
    depthM: [0, 50],
    habitat:
      'Inner continental shelf over sand and mud, coastal waters and river mouths. Recorded in the eastern Johor Strait. Probably a species complex.',
    idFeatures: 'Whipray shape (pointed snout, very long whip-like tail) with white spots on the back (the name).',
    behaviour: 'Eats shrimp, crabs and small lobsters. Caught in very large numbers by tangle nets and trawls.',
    status: st('EN', 2020),
    safety: SAFETY_STINGRAY,
    release: RELEASE,
    risks: { spines: 'venomous' },
    sources: [FB('Maculabatis gerrardi'), W('Maculabatis_gerrardi', 'Maculabatis gerrardi'), EJS, TAF_RAYS, KEPMEN, NOAA],
    lookalikes: [
      { id: 'reticulate-whipray', name: 'Reticulate whipray', tell: 'A dense dark honeycomb pattern instead of white spots.' },
      { id: 'bluespotted-maskray', name: 'Bluespotted maskray', tell: 'Blue spots and a dark mask over the eyes.' },
    ],
  },
  'broad-cowtail-ray': {
    id: 'broad-cowtail-ray',
    family: 'Dasyatidae (stingrays)',
    names: [],
    namesNote: 'No local name was found; "pari ekor lembu" is only a description (cowtail ray).',
    maxCm: 200,
    maxKg: null,
    maxNote: 'disc width',
    habitat: 'Marine and brackish water, reef-associated; Indo-West Pacific, including Indonesia and Malaysia.',
    idFeatures: 'A large stingray with a deep, broad skin fold under the tail (the "cowtail"); the tail is thin beyond it.',
    status: st('VU', 2020),
    safety: SAFETY_STINGRAY,
    release: RELEASE,
    risks: { spines: 'venomous' },
    sources: [FB('Pastinachus ater'), W('Pastinachus', 'Pastinachus (cowtail stingrays)'), KEPMEN, NOAA],
    lookalikes: [{ name: 'Whiprays', tell: 'No deep fold under the tail.' }],
  },
  'reticulate-whipray': {
    id: 'reticulate-whipray',
    family: 'Dasyatidae (stingrays)',
    names: [{ name: 'pari macan', region: 'ID', uncertain: true }],
    namesNote: '"Pari macan" is listed for the honeycomb whipray (Himantura undulata); no name was found for this species.',
    maxCm: 200,
    maxKg: 150,
    maxNote: 'disc width; common 45 cm total length',
    depthM: [0, 50],
    habitat:
      'Off sandy beaches, shallow estuaries and lagoons, sandy parts of reefs, offshore to 50 m; may enter fresh water. Recorded in the eastern Johor Strait. Probably a species complex.',
    idFeatures:
      'Dark spots on a light brown disc, well spaced in young fish and crowded into a reticulate (honeycomb) pattern in adults; white below; tail banded black and white, about 3 times the body length; sharply pointed snout.',
    status: st('EN', 2020),
    safety: `${SAFETY_STINGRAY} FishBase lists it as traumatogenic (wounding).`,
    release: RELEASE,
    risks: { spines: 'venomous' },
    sources: [FB('Himantura uarnak'), W('Reticulate_whipray', 'Reticulate whipray'), EJS, KEPMEN, NOAA],
    sciNote: 'The English name "honeycomb whipray" belongs to Himantura undulata; this is the reticulate whipray (also "honeycomb stingray").',
    lookalikes: [
      { name: 'Leopard whipray (Himantura leoparda)', tell: 'Another spotted whipray, also Endangered.' },
      { id: 'whitespotted-whipray', name: 'Whitespotted whipray', tell: 'White spots, no honeycomb pattern.' },
    ],
  },
  'ocellated-eagle-ray': {
    id: 'ocellated-eagle-ray',
    family: 'Aetobatidae (pelagic eagle rays)',
    names: [],
    namesNote: 'No local name was found; "pari burung" is only a description (bird ray).',
    maxCm: 300,
    maxKg: 200,
    maxNote: 'disc width; common 180 cm',
    depthM: [1, 100],
    habitat: 'Coastal and estuarine water, usually 20–25 m deep; swims in mid-water.',
    idFeatures:
      'Pointed, duck-bill head set off from the wings; dark greenish-grey back with white spots, rarely rings; a very long tail (about 2.8 times the disc width) with long stinging spines.',
    behaviour: 'Crushes hard-shelled bottom animals (hermit crabs, whelks, oysters, clams); also eats crustaceans, worms, octopus and fish.',
    status: st('EN', 2023),
    safety: `${SAFETY_STINGRAY} FishBase lists it as traumatogenic (wounding).`,
    release: RELEASE,
    risks: { spines: 'venomous' },
    sources: [FB('Aetobatus ocellatus'), W('Ocellated_eagle_ray', 'Ocellated eagle ray'), KEPMEN, NOAA],
    sciNote: 'The "spotted eagle ray" (Aetobatus narinari) is now the Atlantic species; the Indo-Pacific fish is this one.',
    lookalikes: [{ name: 'Other rays', tell: 'No other local ray has both the duck-bill head and the white spots.' }],
  },
  'giant-guitarfish': {
    id: 'giant-guitarfish',
    family: 'Glaucostegidae (giant guitarfishes)',
    names: [
      { name: 'pari kikir', region: 'ID' },
      { name: 'pari gitar', region: 'ID', uncertain: true },
    ],
    namesNote: '"Pari kikir" is also used for a small stingray (Brevitrygon walga).',
    maxCm: 270,
    maxKg: null,
    maxNote: 'total length',
    depthM: [0, 100],
    habitat:
      'Intertidal to 100 m; young fish on sand flats, in mangroves and estuaries. The only guitarfish reported to live and breed in fresh water. First confirmed Singapore record in 2021.',
    idFeatures: 'Shark-like rear body with a flat, shovel-shaped head and snout; greyish-brown to yellowish-brown above, with a paler snout.',
    behaviour: 'Eats crustaceans and small fish.',
    status: st('CR', 2018, 'II'),
    safety: SAFETY_WEDGE,
    release: RELEASE,
    risks: {},
    sources: [
      FB('Glaucostegus typus'),
      W('Giant_shovelnose_ray', 'Giant shovelnose ray'),
      MONGA,
      SGP,
      { label: 'Nature in Singapore 2021: first Glaucostegus typus record', url: 'https://lkcnhm.nus.edu.sg/wp-content/uploads/sites/10/2021/12/NIS-2021-0133.pdf' },
      KEPMEN,
      NOAA,
    ],
    sciNote: 'Replaces the "Indonesian guitarfish" (Rhinobatos penggali), which lives only around Java, Bali and Lombok.',
    lookalikes: [{ id: 'bottlenose-wedgefish', name: 'Bottlenose wedgefish', tell: 'A pointed, wedge-shaped snout, white spots and a tall first dorsal fin.' }],
  },
  'bottlenose-wedgefish': {
    id: 'bottlenose-wedgefish',
    family: 'Rhinidae (wedgefishes)',
    names: [
      { name: 'pari kekeh', region: 'ID' },
      { name: 'liong bun', region: 'ID' },
    ],
    maxCm: 300,
    maxKg: null,
    maxNote: 'total length (female)',
    depthM: [0, 60],
    habitat:
      'Inshore on continental shelves, over soft bottoms and near reefs. 66 % of the wedgefish at Singapore ports, mostly said to come from Indonesia and Malaysia.',
    idFeatures: 'Shark-like body with a pointed, wedge-shaped flat snout; white spots on the back; a tall first dorsal fin. Part of a species complex.',
    behaviour: 'Eats crustaceans, molluscs and bottom fish.',
    status: st('CR', 2018, 'II'),
    safety: SAFETY_WEDGE,
    release: RELEASE,
    risks: {},
    sources: [FB('Rhynchobatus australiae'), W('Bottlenose_wedgefish', 'Bottlenose wedgefish'), MONGA, SGP, KEPMEN, NOAA],
    sciNote: 'The "whitespotted guitarfish" is the same species (one fish, several English names). Also listed in CMS Appendix II.',
    lookalikes: [{ id: 'giant-guitarfish', name: 'Giant guitarfish', tell: 'A rounded, shovel-shaped snout and a plain colour.' }],
  },
  'blacktip-reef-shark': {
    id: 'blacktip-reef-shark',
    family: 'Carcharhinidae (requiem sharks)',
    names: [{ name: 'hiu karang sirip hitam', region: 'ID' }],
    namesNote: '"Hiu sirip hitam" alone is also used for the blacktip shark (Carcharhinus limbatus).',
    maxCm: 200,
    maxKg: null,
    maxNote: 'total length',
    depthM: [0, 75],
    habitat: 'Reef flats, drop-offs and mangroves, even fresh water near the sea; alone or in small groups.',
    idFeatures:
      'Short, bluntly rounded snout; all fins black-tipped; the black tip of the first dorsal fin is set off by a light band below it; a dark band along the flank to the pelvic fins; no ridge between the dorsal fins.',
    behaviour: 'Eats fish, crustaceans and cephalopods.',
    status: st('VU', 2020, 'II'),
    safety: 'Sharp teeth; it has bitten people wading in shallow water. Keep hands away from the mouth.',
    release: RELEASE,
    risks: { teeth: true },
    sources: [
      FB('Carcharhinus melanopterus'),
      W('Blacktip_reef_shark', 'Blacktip reef shark'),
      { label: 'NOAA 2023: CITES CoP19 shark listings (in force 25 Nov 2023)', url: 'https://www.fisheries.noaa.gov/s3/2023-05/CITES-HMS-Meeting-May-2023-final.pdf' },
      KEPMEN,
      NOAA,
    ],
  },
};
