'use client';

import { useRef, type ReactNode } from 'react';
import { gsap, MOTION_OK, useGSAP } from '@/lib/gsap';

/**
 * Moves its block at a slightly different pace from the page while it crosses the screen: from `shift` pixels
 * below its place to `shift` above (a negative shift runs the other way). Scrubbed to the scroll by GSAP
 * ScrollTrigger, so it follows the scroll exactly, both ways. The block itself is the element, so a layout's
 * selectors still match it. Stands still under reduced motion.
 */
export function Parallax({ children, className, shift = 40 }: { children: ReactNode; className?: string; shift?: number }) {
  const el = useRef<HTMLDivElement>(null);

  useGSAP(() => {
    const mm = gsap.matchMedia();
    mm.add(MOTION_OK, () => {
      gsap.fromTo(el.current, { y: shift }, {
        y: -shift, ease: 'none',
        scrollTrigger: { trigger: el.current, start: 'top bottom', end: 'bottom top', scrub: 0.5 },
      });
    });
    return () => mm.revert();
  }, { scope: el });

  return <div ref={el} className={className}>{children}</div>;
}
