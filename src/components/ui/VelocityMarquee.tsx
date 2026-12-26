'use client';

import { useRef } from 'react';
import { gsap, MOTION_OK, ScrollTrigger, useGSAP } from '@/lib/gsap';

type Props = {
  rows: readonly (readonly string[])[];
  /** Pixels a second at rest. */
  speed?: number;
  className?: string;
};

/**
 * Rows of words that keep running sideways, each the other way from the last, and speed up with the scroll: a
 * fast flick sends them racing, and scrolling back up turns them round (GSAP ticker plus ScrollTrigger's
 * velocity). A mouse resting on a row slows it. Each row holds its words twice so it can wrap without a seam. It
 * runs only while on screen. Decorative: the same words are listed properly nearby, so the band is hidden from
 * screen readers. Under reduced motion it stands still.
 */
export function VelocityMarquee({ rows, speed = 48, className = '' }: Props) {
  const root = useRef<HTMLDivElement>(null);

  useGSAP(() => {
    const el = root.current;
    if (!el) return;
    const mm = gsap.matchMedia();
    mm.add(MOTION_OK, () => {
      const lanes = [...el.querySelectorAll<HTMLElement>('.vm-row')].map((row, i) => {
        const track = row.querySelector<HTMLElement>('.vm-track')!;
        const set = row.querySelector<HTMLElement>('.vm-set')!;
        const lane = { row, track, set, width: set.offsetWidth, x: 0, way: i % 2 ? 1 : -1, ease: 1, slow: 1, setX: gsap.quickSetter(track, 'x', 'px') };
        if (lane.way === 1) lane.x = -lane.width;
        row.addEventListener('pointerenter', () => { lane.slow = 0.25; });
        row.addEventListener('pointerleave', () => { lane.slow = 1; });
        return lane;
      });
      let boost = 1;
      let turn = 1;
      const tick = (_time: number, dt: number) => {
        const s = Math.min(dt, 64) / 1000;
        boost += (1 - boost) * Math.min(1, s * 2.5);
        for (const lane of lanes) {
          lane.ease += (lane.slow - lane.ease) * Math.min(1, s * 6);
          lane.x += lane.way * turn * speed * boost * lane.ease * s;
          lane.x = gsap.utils.wrap(-lane.width, 0, lane.x);
          lane.setX(lane.x);
        }
      };
      const st = ScrollTrigger.create({
        trigger: el,
        start: 'top bottom',
        end: 'bottom top',
        onToggle: (self) => (self.isActive ? gsap.ticker.add(tick) : gsap.ticker.remove(tick)),
        onUpdate: (self) => {
          boost = Math.max(boost, 1 + Math.min(Math.abs(self.getVelocity()) / 220, 7));
          turn = self.direction;
        },
        onRefresh: () => { for (const lane of lanes) lane.width = lane.set.offsetWidth; },
      });
      if (st.isActive) gsap.ticker.add(tick);
      return () => gsap.ticker.remove(tick);
    });
    return () => mm.revert();
  }, { scope: root });

  return (
    <div ref={root} className={`vm ${className}`} aria-hidden="true">
      {rows.map((items, r) => (
        <div key={r} className="vm-row">
          <div className="vm-track">
            {[0, 1].map((copy) => (
              <div key={copy} className="vm-set">
                {items.map((t) => <span key={t} className="vm-item">{t}</span>)}
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
