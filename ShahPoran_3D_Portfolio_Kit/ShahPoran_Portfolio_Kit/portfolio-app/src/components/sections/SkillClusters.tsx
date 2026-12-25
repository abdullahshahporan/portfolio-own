'use client';

import Link from 'next/link';
import { motion, useMotionValue, useScroll, useTransform, type MotionValue } from 'motion/react';
import { useLayoutEffect, useRef, useSyncExternalStore, type CSSProperties, type ReactNode } from 'react';
import { useMotionPref } from '@/components/layout/MotionPreference';
import { useCoreTrack, type CoreTrackState } from '@/components/three/coreTrackContext';
import { useTouchLight } from '@/components/ui/useTouchLight';
import { emergeAt } from '@/lib/explode';
import type { SkillGroup } from '@/data/skills';

// Two behaviours, both tied to scroll and both reversible:
// - Home, desktop: the cards fly out of the 3D core as it bursts, from its centre to their place in the grid.
// - Elsewhere: each card expands as it rises into view and minimizes as it leaves past the top; in columns
//   it also drifts in from the centre and folds back towards it.
// Every card minimizes on its way out. Only transform and opacity change.

const WIDE = '(min-width: 1280px)'; // xl:grid-cols-4
const TWO = '(min-width: 640px)'; // sm:grid-cols-2
const subscribeCols = (cb: () => void) => {
  const queries = [WIDE, TWO].map((q) => window.matchMedia(q));
  queries.forEach((m) => m.addEventListener('change', cb));
  return () => queries.forEach((m) => m.removeEventListener('change', cb));
};
const readCols = () => (window.matchMedia(WIDE).matches ? 4 : window.matchMedia(TWO).matches ? 2 : 1);
const useColumns = () => useSyncExternalStore(subscribeCols, readCols, () => 1);

// Per-card scroll progress: 0 = its top meets the bottom of the screen, 1 = its bottom leaves the top.
const STOPS = [0, 0.25, 0.75, 1];

const list = { hidden: {}, shown: { transition: { staggerChildren: 0.035, delayChildren: 0.12 } } };
const chip = {
  hidden: { opacity: 0, scale: 0.6, y: 8 },
  shown: { opacity: 1, scale: 1, y: 0, transition: { type: 'spring' as const, stiffness: 380, damping: 24 } },
};

/** Flies its card from the core's centre (emerge 0) to its own grid cell (emerge 1). */
function FromCore({ index, track, children }: { index: number; track: CoreTrackState; children: (e: MotionValue<number>) => ReactNode }) {
  const cell = useRef<HTMLDivElement>(null);
  const { scrollY } = useScroll();
  const e = useTransform(track.progress, (p) => emergeAt(p, index));
  const dx = useMotionValue(0); // core centre minus cell centre, horizontally
  const cellY = useMotionValue(0); // cell centre in page coordinates
  const coreY = useMotionValue(0); // core centre in viewport coordinates while it is pinned

  useLayoutEffect(() => {
    const measure = () => {
      const el = cell.current;
      const sticky = track.stage.current;
      const core = sticky?.querySelector('.core-stage');
      if (!el || !sticky || !core) return;
      const c = el.getBoundingClientRect();
      const s = sticky.getBoundingClientRect();
      const k = core.getBoundingClientRect();
      const pinnedTop = parseFloat(getComputedStyle(sticky).top) || 0;
      dx.set(k.left + k.width / 2 - (c.left + c.width / 2));
      cellY.set(c.top + c.height / 2 + window.scrollY);
      coreY.set(pinnedTop + (k.top - s.top) + k.height / 2);
    };
    measure();
    const ro = new ResizeObserver(measure); // fonts, images and the window all move the cells
    ro.observe(document.documentElement);
    window.addEventListener('resize', measure);
    return () => { ro.disconnect(); window.removeEventListener('resize', measure); };
  }, [track, dx, cellY, coreY]);

  const x = useTransform(() => (1 - e.get()) * dx.get());
  const y = useTransform(() => (1 - e.get()) * (coreY.get() - (cellY.get() - scrollY.get())));
  const scale = useTransform(e, [0, 1], [0.18, 1]);
  const opacity = useTransform(e, [0, 0.3, 1], [0, 1, 1]);
  const pointerEvents = useTransform(e, (v) => (v > 0.98 ? 'auto' : 'none'));

  return (
    <div ref={cell}>
      <motion.div className="h-full" style={{ x, y, scale, opacity, pointerEvents }}>{children(e)}</motion.div>
    </div>
  );
}

const never = () => () => {};

function Cluster({ group, index, cols, reduced, emerge }: {
  group: SkillGroup; index: number; cols: number; reduced: boolean; emerge: MotionValue<number> | null;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const { lit, handlers } = useTouchLight();
  const { scrollYProgress: p } = useScroll({ target: ref, offset: ['start end', 'end start'] });
  const side = cols === 1 ? 0 : index % cols < cols / 2 ? 1 : -1; // left half leans right, right half leans left
  const scale = useTransform(p, STOPS, emerge ? [1, 1, 1, 0.86] : [0.84, 1, 1, 0.86]);
  const x = useTransform(p, STOPS, emerge ? [0, 0, 0, 0] : [36 * side, 0, 0, 28 * side]);
  const opacity = useTransform(p, STOPS, emerge ? [1, 1, 1, 0.45] : [0.3, 1, 1, 0.45]);

  // Coming out of the core, the skills pop in once the card is nearly in place, and fold away if it goes back.
  const out = useSyncExternalStore(
    (cb) => (emerge ? emerge.on('change', cb) : never()),
    () => (emerge ? emerge.get() > 0.75 : false),
    () => false,
  );
  const chips = emerge
    ? { animate: out ? 'shown' : 'hidden' }
    : { whileInView: 'shown', viewport: { once: true, amount: 0.3 } };

  return (
    <motion.div
      ref={ref}
      data-reveal=""
      data-lit={lit}
      {...handlers}
      className="panel cluster h-full"
      // Resting values under reduced motion; dropping the style would leave the last scroll values in place.
      style={{ scale: reduced ? 1 : scale, x: reduced ? 0 : x, opacity: reduced ? 1 : opacity }}
    >
      <h3>{group.group}</h3>
      <p className="muted text-[0.95rem]">{group.blurb}</p>
      <motion.ul className="skill-list" variants={list} initial="hidden" {...chips}>
        {group.items.map((s, i) => (
          <motion.li key={s.name} variants={chip} data-reveal="" style={{ '--i': i } as CSSProperties}>
            {s.slug ? (
              <Link href={`/projects/${s.slug}`} className="skill" title={`Used in ${s.source}`}>
                {s.name}<small>{s.source}</small>
              </Link>
            ) : (
              <span className="skill">{s.name}<small>{s.source}</small></span>
            )}
          </motion.li>
        ))}
      </motion.ul>
    </motion.div>
  );
}

export function SkillClusters({ skills }: { skills: SkillGroup[] }) {
  const { reduced } = useMotionPref();
  const cols = useColumns();
  const track = useCoreTrack();
  const fromCore = track && !reduced ? track : null;

  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {skills.map((group, i) =>
        fromCore ? (
          <FromCore key={group.group} index={i} track={fromCore}>
            {(e) => <Cluster group={group} index={i} cols={cols} reduced={reduced} emerge={e} />}
          </FromCore>
        ) : (
          <Cluster key={group.group} group={group} index={i} cols={cols} reduced={reduced} emerge={null} />
        ),
      )}
    </div>
  );
}
