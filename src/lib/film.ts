// Timeline helpers for the research explainer: which beat is on screen at a given second, and the full state of
// every beat built from a list of changes. Pure functions, so the tests can check the film without a browser.

/** Index of the last beat that has started by `t` (0 before the first). `starts` must be in ascending order. */
export function beatIndexAt(t: number, starts: readonly number[]): number {
  if (starts.length === 0 || !(t >= starts[0])) return 0;
  let lo = 0;
  let hi = starts.length - 1;
  while (lo < hi) {
    const mid = (lo + hi + 1) >> 1;
    if (starts[mid] <= t) lo = mid;
    else hi = mid - 1;
  }
  return lo;
}

/**
 * For each frame, the furthest station (its index in `order`) the camera has been on so far within the frame's part,
 * or -1 before it has been on any. A part restarts the count, so the tracker under the picture fills again each part.
 */
export function furthestStation<C>(frames: readonly { part: number; cam: C }[], order: readonly C[]): number[] {
  const out: number[] = [];
  frames.forEach((f, i) => {
    const before = i > 0 && frames[i - 1].part === f.part ? out[i - 1] : -1;
    out.push(Math.max(before, order.indexOf(f.cam)));
  });
  return out;
}

/**
 * Each beat lists only what changes. A beat marked `reset` starts again from `base`, as each part of the film
 * does; any other beat starts from the beat before it.
 */
export function resolveFrames<F extends object>(base: F, beats: readonly { reset?: boolean; set: Partial<F> }[]): F[] {
  const frames: F[] = [];
  beats.forEach((beat, i) => {
    const from = beat.reset || i === 0 ? base : frames[i - 1];
    frames.push({ ...from, ...beat.set });
  });
  return frames;
}
