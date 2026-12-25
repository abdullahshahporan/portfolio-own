// How the computational core moves. Pure functions, so the timing can be tested without WebGL.

/** Modules travel up to 55% further from the centre when fully open, as the kit specifies. */
export const EXPLODE_SCALE = 0.55;
/** At rest the modules stand slightly apart, so the glass centre shows between them from the resting angle. */
export const REST_SEPARATION = 0.32;
/** Scroll progress through the hero is capped here, so once open the core stays open as it scrolls away. */
export const OPEN_CAP = 0.5;

const clamp01 = (t: number) => Math.min(1, Math.max(0, t));
const smooth = (t: number) => t * t * (3 - 2 * t);
const easeOut = (t: number) => 1 - (1 - t) ** 3;

/** Scroll progress (0 to 1) to how far the core opens (0 to 1): opens between 0.15 and 0.45, settles between 0.6 and 0.8. */
export function explodeAt(progress: number): number {
  if (!Number.isFinite(progress)) return 0;
  const open = smooth(clamp01((progress - 0.15) / 0.3));
  const settle = smooth(clamp01((progress - 0.6) / 0.2));
  return open * (1 - settle);
}

/** How far the modules stand from their assembled positions: the resting gap, with any opening on top. */
export function separationAt(open: number): number {
  const o = Number.isFinite(open) ? clamp01(open) : 0;
  return REST_SEPARATION + (1 - REST_SEPARATION) * o;
}

// Entrance: all eight modules start fully open and settle in four pairs of opposite corners,
// each pair 90 ms after the last and each over 520 ms. About 790 ms in all.
export const ENTRANCE_PAIRS = [[0, 7], [1, 6], [2, 5], [3, 4]] as const;
export const ENTRANCE_STEP = 0.09;
export const ENTRANCE_SETTLE = 0.52;
export const ENTRANCE_TOTAL = (ENTRANCE_PAIRS.length - 1) * ENTRANCE_STEP + ENTRANCE_SETTLE;

/** Opening still left over from the entrance for module `index` (0 to 7) at `seconds` after the first frame. */
export function entranceAt(seconds: number, index: number): number {
  if (!Number.isFinite(seconds)) return 0;
  const pair = Math.max(0, ENTRANCE_PAIRS.findIndex((p) => (p as readonly number[]).includes(index)));
  return 1 - easeOut(clamp01((seconds - pair * ENTRANCE_STEP) / ENTRANCE_SETTLE));
}
