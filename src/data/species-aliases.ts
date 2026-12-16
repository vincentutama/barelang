// CP9b (PLAN-SPECIES binding step 2): ids renamed in CP9 → their new id. Entry chunk, no imports.
// An old group id maps to its PRIMARY species only (kakap-merah → malabar, kuwe → bigeye), never to all the splits.
// Applied in exactly two places: sanitizeConditions (share links, brd:last:v1, presets, updates) and the Fish view's
// #fish?id= routing. An alias is never written back: share payloads and localStorage only ever hold new ids.

export const SPECIES_ALIASES: Readonly<Record<string, string>> = {
  kerapu: 'orange-spotted-grouper',
  whiptail: 'whiptail-bream',
  'kakap-merah': 'malabar-red-snapper',
  'alu-alu': 'pickhandle-barracuda',
  kuwe: 'bigeye-trevally',
};

/** Old id → new id; anything else unchanged. */
export function resolveSpeciesId(id: string): string {
  return Object.hasOwn(SPECIES_ALIASES, id) ? SPECIES_ALIASES[id]! : id;
}
