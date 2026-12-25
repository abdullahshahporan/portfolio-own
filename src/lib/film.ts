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
