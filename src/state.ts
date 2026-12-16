// App state store, validation (sanitize), share-link decode, localStorage (try/catch). DOM-free.
import type {
  AppState,
  Clarity,
  Conditions,
  CurrentKey,
  EgiRig,
  FloatRig,
  JigKind,
  JigRig,
  MainLine,
  PaternosterRig,
  ReelId,
  Rig,
  RigKind,
  RodId,
  Route,
  Tackle,
} from './types';
import { DEFAULT_PRESET_ID, loadPreset } from './data/presets';
import { CHECKLIST } from './data/checklist';
import {
  CLARITY_KEYS,
  CURRENT_KEYS,
  DEPTH_RANGE,
  FLOAT_HOOK_SIZES,
  FLOAT_RANGES,
  JIG_COLOURS,
  JIG_RANGES,
  LEADER_LENGTH_RANGE,
  LIVE_BAITS,
  PATERNOSTER_BAITS,
  PATERNOSTER_HOOK_SIZES,
  PATERNOSTER_RANGES,
  RIG_KINDS,
  SPOOL_RANGE,
  defaultRig,
} from './data/rigs';
import type { NumRange } from './data/rigs';
import { LEADER_LB, MONO_TABLE, PE_TABLE, mainBreakLb, mainDiameterMm, peEquivalent } from './data/lines';
import { ROD_IDS } from './data/rods';
import { REEL_IDS, capacityM, reelById } from './data/reels';
import { TARGET_IDS } from './data/species';
import { resolveSpeciesId } from './data/species-aliases';
import { EGI_GRADES, EGI_SINKS, TIPRUN_GRADES, TIPRUN_SINKER_STEPS, defaultEgi, sinksFor } from './data/egi';

export const STORAGE_LAST = 'brd:last:v1';
export const STORAGE_GEAR = 'brd:gear:v1';
const ROUTES: readonly Route[] = ['designer', 'tackle', 'fish', 'guide'];
const HISTORY_MAX = 50;

/** `#tackle` → tackle; `#designer?s=xyz` → designer + share 'xyz'; `#fish?id=gt` → fish + id 'gt' (id only for
 *  #fish); unknown/empty → designer. */
export function parseHash(hash: string): { route: Route; share: string | null; id: string | null } {
  const h = hash.startsWith('#') ? hash.slice(1) : hash;
  const q = h.indexOf('?');
  const name = q === -1 ? h : h.slice(0, q);
  const params = new URLSearchParams(q === -1 ? '' : h.slice(q + 1));
  const route = (ROUTES as readonly string[]).includes(name) ? (name as Route) : 'designer';
  return { route, share: params.get('s'), id: route === 'fish' ? params.get('id') : null };
}

/** Default state = preset "Kerapu on the reef" (fresh copy). */
export function defaultState(): AppState {
  const p = loadPreset(DEFAULT_PRESET_ID)!;
  return { v: 1, conditions: p.conditions, rig: p.rig, tackle: p.tackle };
}

export function safeGet(key: string): string | null {
  try {
    return globalThis.localStorage?.getItem(key) ?? null;
  } catch {
    return null;
  }
}

export function safeSet(key: string, value: string): void {
  try {
    globalThis.localStorage?.setItem(key, value);
  } catch {
    /* storage off or full — app keeps working */
  }
}

// ---------------------------------------------------------------------------
// sanitize — THE validator (decode, localStorage restore, every update)
// ---------------------------------------------------------------------------

type Obj = Record<string, unknown>;
const obj = (v: unknown): Obj => (v !== null && typeof v === 'object' && !Array.isArray(v) ? (v as Obj) : {});

/** Clamp to range, snap to step from min, strip float drift. */
export function snap(v: number, r: NumRange): number {
  const c = Math.min(r.max, Math.max(r.min, v));
  return Number((r.min + Math.round((c - r.min) / r.step) * r.step).toFixed(4));
}

function num(v: unknown, r: NumRange, def: number): number {
  return typeof v === 'number' && Number.isFinite(v) ? snap(v, r) : def;
}

function oneOf<T extends string>(v: unknown, list: readonly T[], def: T): T {
  return typeof v === 'string' && (list as readonly string[]).includes(v) ? (v as T) : def;
}

function bool(v: unknown, def: boolean): boolean {
  return typeof v === 'boolean' ? v : def;
}

/** Nearest value in a list (ties → the lower one); non-finite → def. */
function nearest(v: unknown, list: readonly number[], def: number): number {
  if (typeof v !== 'number' || !Number.isFinite(v)) return def;
  let best = list[0]!;
  for (const x of list) if (Math.abs(x - v) < Math.abs(best - v)) best = x;
  return best;
}

function sanitizeConditions(raw: unknown, def: Conditions): Conditions {
  const o = obj(raw);
  // CP9b: old ids → new ids, then designer targets only (release species never get in), then dedupe (first wins)
  const species = Array.isArray(o.species)
    ? [
        ...new Set(
          o.species
            .filter((s): s is string => typeof s === 'string')
            .map(resolveSpeciesId)
            .filter((s) => TARGET_IDS.includes(s)),
        ),
      ]
    : def.species;
  return {
    depthM: num(o.depthM, DEPTH_RANGE, def.depthM),
    current: oneOf<CurrentKey>(o.current, CURRENT_KEYS, def.current),
    clarity: oneOf<Clarity>(o.clarity, CLARITY_KEYS, def.clarity),
    species,
  };
}

function sanitizePaternoster(o: Obj): PaternosterRig {
  const d = defaultRig('paternoster') as PaternosterRig;
  const R = PATERNOSTER_RANGES;
  const hooks = num(o.hooks, R.hooks, d.hooks) as 1 | 2 | 3;
  const baitKeys = Object.keys(PATERNOSTER_BAITS);
  const rawBait = Array.isArray(o.bait) ? o.bait : [];
  const bait: string[] = [];
  for (let i = 0; i < hooks; i++) {
    const fallback = d.bait[i] ?? d.bait[d.bait.length - 1]!;
    bait.push(oneOf(rawBait[i], baitKeys, fallback));
  }
  const wl = obj(o.weakLink);
  const wire = obj(o.wire);
  return {
    kind: 'paternoster',
    hooks,
    swivelToTopCm: num(o.swivelToTopCm, R.swivelToTopCm, d.swivelToTopCm),
    hookSpacingCm: num(o.hookSpacingCm, R.hookSpacingCm, d.hookSpacingCm),
    snoodCm: num(o.snoodCm, R.snoodCm, d.snoodCm),
    bottomHookToSinkerCm: num(o.bottomHookToSinkerCm, R.bottomHookToSinkerCm, d.bottomHookToSinkerCm),
    hookSize: oneOf(o.hookSize, PATERNOSTER_HOOK_SIZES, d.hookSize as (typeof PATERNOSTER_HOOK_SIZES)[number]),
    bait,
    sinkerOz: num(o.sinkerOz, R.sinkerOz, d.sinkerOz),
    weakLink: {
      on: bool(wl.on, d.weakLink.on),
      cm: num(wl.cm, R.weakLinkCm, d.weakLink.cm),
      lb: num(wl.lb, R.weakLinkLb, d.weakLink.lb),
    },
    wire: { on: bool(wire.on, d.wire.on), cm: num(wire.cm, R.wireCm, d.wire.cm) },
  };
}

function sanitizeFloat(o: Obj): FloatRig {
  const d = defaultRig('float') as FloatRig;
  const wire = obj(o.wire);
  return {
    kind: 'float',
    stopperToBaitM: num(o.stopperToBaitM, FLOAT_RANGES.stopperToBaitM, d.stopperToBaitM),
    ballSinkerOz: num(o.ballSinkerOz, FLOAT_RANGES.ballSinkerOz, d.ballSinkerOz),
    wire: { on: bool(wire.on, d.wire.on), cm: num(wire.cm, FLOAT_RANGES.wireCm, d.wire.cm) },
    hookSize: oneOf(o.hookSize, FLOAT_HOOK_SIZES, d.hookSize as (typeof FLOAT_HOOK_SIZES)[number]),
    liveBait: oneOf(o.liveBait, LIVE_BAITS, d.liveBait),
  };
}

function sanitizeJig(kind: JigKind, o: Obj): JigRig {
  const d = defaultRig(kind) as JigRig;
  return {
    kind,
    jigGrams: num(o.jigGrams, JIG_RANGES[kind], d.jigGrams),
    material: oneOf(o.material, ['lead', 'tungsten'] as const, d.material),
    colour: oneOf(o.colour, Object.keys(JIG_COLOURS), d.colour),
    assist: oneOf(o.assist, ['front', 'front+tail'] as const, d.assist),
  };
}

/** CP9d step 14: grade from the list; tip-run grade 3 or 3.5 (else 3.5) and no sink type; shallow needs grade ≥ 3, deep
 *  only 3.5 (else standard); sinker = nearest Yamashita TR size, 0 when casting. */
function sanitizeEgi(o: Obj): EgiRig {
  const method = oneOf(o.method, ['cast', 'tiprun'] as const, 'cast');
  const d = defaultEgi(method);
  let grade = nearest(o.grade, EGI_GRADES, d.grade) as EgiRig['grade'];
  if (method === 'tiprun' && !TIPRUN_GRADES.includes(grade)) grade = 3.5;
  let sink = oneOf(o.sink, EGI_SINKS, d.sink);
  if (method === 'tiprun' || !sinksFor(grade).includes(sink)) sink = 'standard';
  const sinkerG = method === 'cast' ? 0 : nearest(o.sinkerG, TIPRUN_SINKER_STEPS, d.sinkerG);
  return { kind: 'egi', method, grade, sink, sinkerG };
}

function sanitizeRig(raw: unknown): Rig {
  const o = obj(raw);
  const kind = oneOf<RigKind | ''>(o.kind, RIG_KINDS, '');
  if (kind === '') return defaultRig('paternoster');
  if (kind === 'paternoster') return sanitizePaternoster(o);
  if (kind === 'float') return sanitizeFloat(o);
  if (kind === 'egi') return sanitizeEgi(o);
  return sanitizeJig(kind, o);
}

function sanitizeMain(raw: unknown, def: MainLine): MainLine {
  const o = obj(raw);
  const kind = oneOf<'pe' | 'mono' | ''>(o.kind, ['pe', 'mono'], '');
  if (kind === '') return { ...def };
  const list = kind === 'pe' ? PE_TABLE.map((r) => r.pe) : MONO_TABLE.map((r) => r.lb);
  const fallback = kind === def.kind ? def.rating : kind === 'pe' ? 2 : 30;
  return { kind, rating: nearest(o.rating, list, fallback) };
}

function sanitizeTackle(raw: unknown, def: Tackle): Tackle {
  const o = obj(raw);
  const l = obj(o.leader);
  return {
    rodId: oneOf<RodId>(o.rodId, ROD_IDS, def.rodId),
    reelId: oneOf<ReelId>(o.reelId, REEL_IDS, def.reelId),
    main: sanitizeMain(o.main, def.main),
    leader: {
      material: oneOf(l.material, ['fluoro', 'nylon'] as const, def.leader.material),
      lb: nearest(l.lb, LEADER_LB, def.leader.lb),
      lengthM: num(l.lengthM, LEADER_LENGTH_RANGE, def.leader.lengthM),
    },
    spoolM: num(o.spoolM, SPOOL_RANGE, def.spoolM),
  };
}

export function sanitize(raw: unknown): AppState {
  const def = defaultState();
  const o = obj(raw);
  return {
    v: 1,
    conditions: sanitizeConditions(o.conditions, def.conditions),
    rig: sanitizeRig(o.rig),
    tackle: sanitizeTackle(o.tackle, def.tackle),
  };
}

// ---------------------------------------------------------------------------
// Share payload: JSON → UTF-8 → base64url (PLAN CP5 §4.1)
// ---------------------------------------------------------------------------

/** Payload length limit (chars); longer links are rejected before decoding. */
export const SHARE_MAX = 8192;
const B64URL = /^[A-Za-z0-9_-]+$/;

/** UTF-8 text → base64url without padding. */
export function toBase64Url(text: string): string {
  const bytes = new TextEncoder().encode(text);
  let bin = '';
  for (let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

/** base64url → UTF-8 text. Throws on bad base64 or invalid UTF-8. */
export function fromBase64Url(b64: string): string {
  const std = b64.replace(/-/g, '+').replace(/_/g, '/');
  const bin = atob(std + '='.repeat((4 - (std.length % 4)) % 4));
  const bytes = Uint8Array.from(bin, (c) => c.charCodeAt(0));
  return new TextDecoder('utf-8', { fatal: true }).decode(bytes);
}

export function encodeShare(s: AppState): string {
  return toBase64Url(JSON.stringify(sanitize(s)));
}

/** Share payload → sanitized state, or null for anything invalid. Never throws. */
export function decodeShare(payload: string): AppState | null {
  // chat apps glue '.' or ')' onto links: drop trailing characters outside the alphabet
  const p = String(payload).trim().replace(/[^A-Za-z0-9_-]+$/, '');
  if (p === '' || p.length > SHARE_MAX || !B64URL.test(p)) return null;
  try {
    const raw: unknown = JSON.parse(fromBase64Url(p));
    if (raw === null || typeof raw !== 'object' || Array.isArray(raw)) return null;
    if ('v' in raw && (raw as { v: unknown }).v !== 1) return null;
    return sanitize(raw);
  } catch {
    return null;
  }
}

// ---------------------------------------------------------------------------
// Store
// ---------------------------------------------------------------------------

export type ChangeKind = 'value' | 'structure';
type Listener = (s: AppState, kind: ChangeKind) => void;

let state: AppState = defaultState();
let committed: AppState = structuredClone(state);
let past: AppState[] = [];
let future: AppState[] = [];
const listeners = new Set<Listener>();

const same = (a: AppState, b: AppState) => JSON.stringify(a) === JSON.stringify(b);

function notify(kind: ChangeKind): void {
  for (const fn of [...listeners]) fn(state, kind);
}

export function getState(): AppState {
  return state;
}

/** Number of live subscribers (DEV leak check). */
export function listenerCount(): number {
  return listeners.size;
}

export function subscribe(fn: Listener): () => void {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

/** Clone → mutate → sanitize → notify. No history (call commit() to record). */
export function update(mutator: (draft: AppState) => void, kind: ChangeKind = 'value'): void {
  const draft = structuredClone(state);
  mutator(draft);
  state = sanitize(draft);
  notify(kind);
}

/** Record the current state as a history step if it differs from the last one. */
export function commit(): void {
  if (same(state, committed)) return;
  past.push(committed);
  if (past.length > HISTORY_MAX) past.shift();
  future = [];
  committed = structuredClone(state);
}

export function canUndo(): boolean {
  return past.length > 0 || !same(state, committed);
}

export function canRedo(): boolean {
  return future.length > 0 && same(state, committed);
}

export function undo(): void {
  commit();
  const prev = past.pop();
  if (!prev) return;
  future.push(committed);
  committed = prev;
  state = structuredClone(prev);
  notify('structure');
}

export function redo(): void {
  commit();
  const next = future.pop();
  if (!next) return;
  past.push(committed);
  committed = next;
  state = structuredClone(next);
  notify('structure');
}

/** Replace the whole state (preset, reset, restore) as one undoable step. */
export function loadState(s: unknown): void {
  commit();
  state = sanitize(s);
  commit();
  notify('structure');
}

/** Startup: share link → last-used → default. History starts empty. */
export function initStore(share: string | null): 'share' | 'storage' | 'default' {
  let origin: 'share' | 'storage' | 'default' = 'default';
  let next: AppState | null = null;
  if (share !== null) {
    next = decodeShare(share);
    if (next) origin = 'share';
  }
  if (!next) {
    const raw = safeGet(STORAGE_LAST);
    if (raw !== null) {
      try {
        next = sanitize(JSON.parse(raw));
        origin = 'storage';
      } catch {
        next = null;
      }
    }
  }
  state = sanitize(next ?? defaultState());
  committed = structuredClone(state);
  past = [];
  future = [];
  return origin;
}

// ---------------------------------------------------------------------------
// Presets (designer chips, Reset, guide "Open in designer")
// ---------------------------------------------------------------------------

let lastPresetId = DEFAULT_PRESET_ID;

/** Id of the preset loaded last (Reset goes back to it). */
export function getLastPresetId(): string {
  return lastPresetId;
}

/** Load a preset as one undoable step and remember it. Unknown id → nothing changes (false). */
export function applyPreset(id: string): boolean {
  const p = loadPreset(id);
  if (!p) return false;
  lastPresetId = id;
  loadState({ v: 1, conditions: p.conditions, rig: p.rig, tackle: p.tackle });
  return true;
}

// ---------------------------------------------------------------------------
// Tackle helpers (pure)
// ---------------------------------------------------------------------------

/** Spool metres that fit on the tackle's reel for its main line (falls back to the current number). */
function fitSpool(t: Tackle): number {
  const reel = reelById(t.reelId);
  return reel ? snap(capacityM(reel, mainDiameterMm(t.main)), SPOOL_RANGE) : t.spoolM;
}

/** New reel → spoolM refilled to that reel's capacity for the main line. */
export function withReel(t: Tackle, reelId: ReelId): Tackle {
  const next = { ...t, reelId };
  return { ...next, spoolM: fitSpool(next) };
}

/** New main line → spoolM refilled to the reel's capacity for it. */
export function withMain(t: Tackle, main: MainLine): Tackle {
  const next = { ...t, main: { ...main } };
  return { ...next, spoolM: fitSpool(next) };
}

/** PE → mono: the MONO lb nearest the PE break strength (ties go down). Mono → PE: peEquivalent. */
export function switchMainKind(main: MainLine, kind: 'pe' | 'mono'): MainLine {
  if (main.kind === kind) return { ...main };
  if (kind === 'pe') return { kind: 'pe', rating: peEquivalent(main) };
  const lb = mainBreakLb(main);
  let best = MONO_TABLE[0]!.lb;
  for (const r of MONO_TABLE) if (Math.abs(r.lb - lb) < Math.abs(best - lb)) best = r.lb;
  return { kind: 'mono', rating: best };
}

// ---------------------------------------------------------------------------
// Gear checklist storage (brd:gear:v1 = JSON array of checked item ids)
// ---------------------------------------------------------------------------

export const GEAR_IDS: readonly string[] = CHECKLIST.flatMap((c) => c.items.map((i) => i.id));

/** Bad JSON, non-arrays, non-strings and unknown ids are ignored. */
export function parseGear(raw: string | null): Set<string> {
  if (raw === null) return new Set();
  let v: unknown;
  try {
    v = JSON.parse(raw);
  } catch {
    return new Set();
  }
  if (!Array.isArray(v)) return new Set();
  return new Set(v.filter((x): x is string => typeof x === 'string' && GEAR_IDS.includes(x)));
}

/** Stable order (checklist order) so the stored string doesn't depend on tick order. */
export function serializeGear(set: ReadonlySet<string>): string {
  return JSON.stringify(GEAR_IDS.filter((id) => set.has(id)));
}

export function resetStoreForTests(): void {
  lastPresetId = DEFAULT_PRESET_ID;
  state = defaultState();
  committed = structuredClone(state);
  past = [];
  future = [];
  listeners.clear();
}
