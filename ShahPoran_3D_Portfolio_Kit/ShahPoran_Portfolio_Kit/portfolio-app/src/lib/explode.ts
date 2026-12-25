// Maps scroll progress through the hero track (0 to 1) to how far the core's modules separate (0 to 1).
// Opens between 0.15 and 0.45, holds, then settles back between 0.6 and 0.8, so scrolling up reverses it.
export const EXPLODE_SCALE = 0.55; // modules travel up to 55% further from the centre, as the kit specifies

const clamp01 = (t: number) => Math.min(1, Math.max(0, t));
const smooth = (t: number) => t * t * (3 - 2 * t);

export function explodeAt(progress: number): number {
  if (!Number.isFinite(progress)) return 0;
  const open = smooth(clamp01((progress - 0.15) / 0.3));
  const settle = smooth(clamp01((progress - 0.6) / 0.2));
  return open * (1 - settle);
}

// Desktop hand-off from the core to the skill cards. The core holds open, then bursts out of view while
// the cards fly out of it, one after another. Scrolling back up reverses both.

/** Most of the track the desktop core uses for opening: it stays open instead of settling. */
export const DESKTOP_OPEN_CAP = 0.5;

/** How visible the desktop core is: fully until 0.4, gone by 0.7. */
export function coreVisibleAt(progress: number): number {
  if (!Number.isFinite(progress)) return 1;
  return 1 - smooth(clamp01((progress - 0.4) / 0.3));
}

/** How far skill card `index` has come out of the core: 0 inside it, 1 in its place. Cards start 0.06 apart. */
export function emergeAt(progress: number, index: number): number {
  if (!Number.isFinite(progress)) return 1;
  const start = 0.32 + index * 0.06;
  return smooth(clamp01((progress - start) / 0.38));
}
