// CP7b: diagram hotspots → which parameter group (and control) they open. Pure; no DOM. (Lazy: used by sheet-ctl.)
import type { AppState } from './types';

export interface HotTarget {
  route: 'designer' | 'tackle';
  group: string;
  /** id of the control to focus (a radio group's name for segmented groups); none → the group's switcher key */
  field?: string;
}

/** Field the water view's line opens, per rig kind (the weight that sets the lean; the float's depth). */
function lineField(s: AppState): string {
  const r = s.rig;
  if (r.kind === 'egi') return r.method === 'tiprun' ? 'egi-sinker' : 'egi-grade';
  return r.kind === 'paternoster' ? 'sinker-oz' : r.kind === 'float' ? 'stopper-bait-m' : 'jig-g';
}

const RIG_FIELDS: Record<string, string> = {
  sinker: 'sinker-oz',
  'weak-link': 'wl-on',
  snood: 'snood-cm',
  'dim-top': 'swivel-top-cm',
  'dim-spacing': 'hook-spacing-cm',
  'dim-bottom': 'hook-sinker-cm',
  float: 'stopper-bait-m',
  'ball-sinker': 'ball-sinker-oz',
  wire: 'wire-on',
  bait: 'live-bait',
  jig: 'jig-g',
  assist: 'assist',
  // CP9d egi close-up
  egi: 'egi-grade',
  kanna: 'egi-grade',
  'tr-sinker': 'egi-sinker',
};

/** PLAN 4.CP7 7b hotTarget table. Unknown ids → null. */
export function hotTarget(hot: string, s: AppState): HotTarget | null {
  switch (hot) {
    case 'boat':
      return { route: 'designer', group: 'setup', field: 'rig-kind' };
    case 'depth':
      return { route: 'designer', group: 'conditions', field: 'depth' };
    case 'current':
      return { route: 'designer', group: 'conditions', field: 'current' };
    case 'water':
      return { route: 'designer', group: 'conditions', field: 'clarity' };
    case 'line':
      return { route: 'designer', group: 'rig', field: lineField(s) };
    case 'leader':
      return { route: 'tackle', group: 'leader' };
    case 'braid':
      return { route: 'tackle', group: 'line' };
  }
  if (hot === 'reef' || hot.startsWith('zone-')) {
    const first = s.conditions.species[0];
    return first ? { route: 'designer', group: 'targets', field: `sp-${first}` } : { route: 'designer', group: 'targets' };
  }
  if (/^hook-\d$/.test(hot)) return { route: 'designer', group: 'rig', field: 'hook-size' };
  // the lead keel: the sink type when casting, the clip-on sinker for tip-run
  if (hot === 'keel') return { route: 'designer', group: 'rig', field: s.rig.kind === 'egi' && s.rig.method === 'tiprun' ? 'egi-sinker' : 'egi-sink' };
  const f = RIG_FIELDS[hot];
  return f ? { route: 'designer', group: 'rig', field: f } : null;
}
