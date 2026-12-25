'use client';

import { useScroll, useTransform } from 'motion/react';
import { useRef, useSyncExternalStore, type ReactNode } from 'react';
import { OPEN_CAP } from '@/lib/explode';
import { CoreStage } from './CoreStage';

// The hero and its core. Desktop puts the core beside the text, narrow screens below it. Scrolling opens the core
// to show its centre, and it keeps scrolling with the page, so it moves up and away as the selected work comes in.
// Nothing pins, the text never moves, and scrolling back closes the core again. Native scrolling throughout.

const DESKTOP = '(min-width: 1024px)';
const subscribe = (cb: () => void) => {
  const m = window.matchMedia(DESKTOP);
  m.addEventListener('change', cb);
  return () => m.removeEventListener('change', cb);
};

export function CoreTrack({ hero }: { hero: ReactNode }) {
  const rail = useRef<HTMLDivElement>(null);
  const desktop = useSyncExternalStore(subscribe, () => window.matchMedia(DESKTOP).matches, () => true);

  // Desktop: the core is on screen from the start, so it opens as soon as the page scrolls.
  // Narrow screens: it sits below the text, so it opens as it passes the lower part of the screen.
  const { scrollYProgress: leaving } = useScroll({ target: rail, offset: ['start start', 'end start'] });
  const { scrollYProgress: passing } = useScroll({ target: rail, offset: ['start 0.75', 'end start'] });
  const openLeaving = useTransform(leaving, (p) => Math.min(p, OPEN_CAP));
  const openPassing = useTransform(passing, (p) => Math.min(p, OPEN_CAP));

  return (
    <div className="core-track container-x">
      <div className="hero-dots" aria-hidden="true" />
      {hero}
      <div ref={rail} className="core-rail">
        <CoreStage progress={desktop ? openLeaving : openPassing} priority />
      </div>
    </div>
  );
}
