'use client';

import { motion, useMotionValueEvent, useScroll, useTransform } from 'motion/react';
import { useMemo, useRef, useState, useSyncExternalStore, type ReactNode } from 'react';
import { useMotionPref } from '@/components/layout/MotionPreference';
import { DESKTOP_OPEN_CAP, coreVisibleAt } from '@/lib/explode';
import { CoreStage } from './CoreStage';
import { CoreTrackContext } from './coreTrackContext';

// Desktop: the core sits in a sticky right column beside the hero. Scrolling on opens it, then it bursts out
// of view while the skill cards fly out of it into a full-width grid (see SkillClusters). Scrolling up reverses
// all of it. Narrow screens stack hero, core and skills, and the core's own pass through the viewport drives it.
// Without JavaScript the core simply scrolls away with the hero. Native scrolling throughout.

const DESKTOP = '(min-width: 1024px)';
const subscribe = (cb: () => void) => {
  const m = window.matchMedia(DESKTOP);
  m.addEventListener('change', cb);
  return () => m.removeEventListener('change', cb);
};
const noop = () => () => {};

export function CoreTrack({ hero, after }: { hero: ReactNode; after: ReactNode }) {
  const { reduced } = useMotionPref();
  const track = useRef<HTMLDivElement>(null);
  const rail = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const desktop = useSyncExternalStore(subscribe, () => window.matchMedia(DESKTOP).matches, () => true);
  const hydrated = useSyncExternalStore(noop, () => true, () => false);
  const handOff = desktop && hydrated;

  const { scrollYProgress: trackProgress } = useScroll({ target: track, offset: ['start start', 'end end'] });
  const { scrollYProgress: railProgress } = useScroll({ target: rail, offset: ['start 0.7', 'end start'] });
  const openProgress = useTransform(trackProgress, (p) => Math.min(p, DESKTOP_OPEN_CAP));
  const visible = useTransform(trackProgress, coreVisibleAt);
  const burst = useTransform(visible, (v) => 1 + (1 - v) * 0.14);

  // Stop rendering WebGL once the core has faded out.
  const [gone, setGone] = useState(false);
  useMotionValueEvent(visible, 'change', (v) => setGone(handOff && v < 0.01));

  const context = useMemo(() => (handOff ? { progress: trackProgress, stage } : null), [handOff, trackProgress]);

  return (
    <div ref={track} className="core-track container-x" data-handoff={handOff}>
      <div className="hero-dots" aria-hidden="true" />
      {hero}
      <div ref={rail} className="core-rail">
        <motion.div
          ref={stage}
          className="core-sticky"
          // Resting values off desktop: Motion keeps the last inline values if this style were dropped on resize.
          style={{ opacity: handOff ? visible : 1, scale: handOff && !reduced ? burst : 1 }}
        >
          <CoreStage progress={desktop ? openProgress : railProgress} priority paused={gone} />
        </motion.div>
      </div>
      <CoreTrackContext.Provider value={context}>{after}</CoreTrackContext.Provider>
    </div>
  );
}
