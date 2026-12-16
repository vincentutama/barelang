// Fish-tab facts: kakap-bakau (SPECIES.md; lazy, one chunk per species — CP9e E1).
import type { SpeciesInfo } from '../species-info';
import { W, TAF, RED } from '../info-src';

const info: SpeciesInfo = {
  id: 'kakap-bakau',
  family: 'Lutjanidae (snappers)',
  names: [
    { name: 'kakap bakau', region: 'anglers', uncertain: true },
    { name: 'kakap merah bakau', region: 'ID' },
    { name: 'kakap merah', region: 'ID' },
    { name: 'merah bakau', region: 'MY', uncertain: true },
    { name: 'jenahak temerah', region: 'MY', uncertain: true },
    { name: 'siakap merah', region: 'MY', uncertain: true },
  ],
  typicalKg: [1, 4],
  maxCm: 150,
  maxKg: null,
  maxNote: 'common 80 cm',
  habitat: 'Juveniles live in mangrove estuaries, sometimes fresh water; adults move to offshore reefs and open water.',
  idFeatures:
    'Copper-bronze to dark reddish-brown body; prominent canine fangs; estuary fish are darker with pale bars. Look-alike: the red bass (Lutjanus bohar), which is darker and has a groove from the nostril to the eye.',
  behaviour:
    'Mainly a night-feeding ambush predator of fish, crabs, prawns and squid around roots, snags and rock walls; dives for cover when hooked.',
  fishing:
    'Bottom bait rig or float with live prawn or small fish tight to pillars, kelong and mangrove edges; micro jig near structure. Lock the drag and pull it away from the snag.',
  handling:
    'Sharp fangs and spines. The red bass look-alike is a known ciguatera carrier: be sure of the ID before eating a big reef "jack".',
  risks: { teeth: true, spines: 'sharp', ciguatera: 'look-alike' },
  sources: [W('Mangrove_jack', 'Mangrove jack'), TAF(`${RED}/snappers`, 'Snappers')],
};
export default info;
