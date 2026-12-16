// Fish-tab facts: pencil-squid (SPECIES.md; lazy, one chunk per species — CP9e E1).
import type { SpeciesInfo } from '../species-info';
import { W, SLB, CREEL, SQUID_SEASON } from '../info-src';

const info: SpeciesInfo = {
  id: 'pencil-squid',
  family: 'Loliginidae (inshore squids)',
  names: [
    { name: 'cumi-cumi', region: 'ID' },
    { name: 'sotong', region: 'MY', uncertain: true },
  ],
  namesNote: 'In Malaysian and Riau Malay "sotong" means squid in general. Batam catch records say "cumi-cumi".',
  typicalKg: [0.05, 0.2],
  typicalCm: [10, 20],
  maxCm: 40,
  maxKg: 1.5,
  maxNote: 'mantle length of a male Indian squid (female 23.5 cm); commonly about 15 cm',
  depthM: [3, 170],
  habitat:
    'Shallow coastal (neritic) water: the Indian squid lives at 3–170 m, the mitre squid at 15–170 m, usually 40–150 m. Squid is the top hook-and-line catch at Bintan and one of the top catches at Batam.',
  idFeatures:
    'Slender, torpedo-shaped mantle; broad fins about half the mantle length, at the rear; 8 arms and 2 longer tentacles.',
  behaviour:
    'Rises to the surface at night and is attracted to light. Eats fish (70–90 % of the diet in the Gulf of Thailand), crustaceans and other squid; cannibalism is common.',
  fishing:
    'At night under lights from pelantar, kelong and boats with a small egi (2.0–2.5) or squid jigs; also caught with tangkul lift nets. The egi rig comes to the designer in a later update.',
  handling: 'The beak can bite, and it squirts ink: point it away from people and gear. Excellent eating.',
  season: 'Regional, approx. (not Batam data): Bangka peaks Nov–Dec; Karimata Strait Sep–Dec.',
  risks: {},
  sources: [
    SLB('Uroteuthis duvaucelii'),
    SLB('Uroteuthis chinensis'),
    W('Uroteuthis_duvaucelii', 'Uroteuthis duvaucelii'),
    CREEL,
    { label: 'Mongabay: tangkul pelantar in Batam', url: 'https://mongabay.co.id/2022/11/01/tangkul-pelantar-cara-santai-nelayan-pesisir-batam-tangkap-ikan/' },
    ...SQUID_SEASON,
    { label: 'Loliginid squid diets, Gulf of Thailand (PMC)', url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC7289379' },
  ],
  sciNote:
    'A group entry: catch records lump "squid". Most likely the mitre squid (U. chinensis) and the Indian squid (U. duvaucelii).',
  photoSpecies: 'Indian squid (Uroteuthis duvaucelii)',
  lookalikes: [
    { id: 'bigfin-reef-squid', name: 'Bigfin reef squid', tell: 'Fins along almost the whole mantle.' },
    { id: 'cuttlefish', name: 'Cuttlefish', tell: 'Oval, flat body with a fin skirt all round and a hard cuttlebone.' },
  ],
};
export default info;
