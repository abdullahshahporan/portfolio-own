'use client';

import { useRef, type ReactNode } from 'react';
import { gsap, MOTION_OK, ScrollTrigger, useGSAP } from '@/lib/gsap';

/**
 * A beam drawn down the side of a list as it is read: the line fills to the point 60% down the screen, a glowing
 * head rides its tip, and each row's marker lights as the beam reaches it (and dims again when scrolled back above
 * it). Scrubbed to the scroll by GSAP ScrollTrigger. Without scripts or under reduced motion the beam is drawn in
 * full and every row is lit.
 */
export function TraceBeam({ children }: { children: ReactNode }) {
  const root = useRef<HTMLDivElement>(null);

  useGSAP(() => {
    const el = root.current;
    if (!el) return;
    const mm = gsap.matchMedia();
    mm.add(MOTION_OK, () => {
      el.dataset.trace = 'on';
      const line = el.querySelector<HTMLElement>('.trace-line')!;
      const scroll = { trigger: el, start: 'top 60%', end: 'bottom 60%', scrub: 0.3, invalidateOnRefresh: true };
      const tl = gsap.timeline({ scrollTrigger: scroll });
      tl.fromTo('.trace-fill', { scaleY: 0 }, { scaleY: 1, ease: 'none' }, 0)
        .fromTo('.trace-head', { y: 0 }, { y: () => line.offsetHeight, ease: 'none' }, 0);
      const rows = [...el.querySelectorAll<HTMLElement>(':scope > ul > li')].map((li) =>
        ScrollTrigger.create({ trigger: li, start: 'top 60%', end: 'max', toggleClass: 'is-lit' }));
      return () => {
        rows.forEach((r) => r.kill());
        delete el.dataset.trace;
      };
    });
    return () => mm.revert();
  }, { scope: root });

  return (
    <div ref={root} className="trace">
      <span className="trace-line" aria-hidden="true"><span className="trace-fill" /></span>
      <span className="trace-head" aria-hidden="true" />
      {children}
    </div>
  );
}
