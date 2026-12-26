'use client';

import { useRef, type ReactNode } from 'react';
import { FINE_POINTER, gsap, MOTION_OK, useGSAP } from '@/lib/gsap';

/**
 * A magnetic pull for a main action: with a mouse near it, the wrapper leans toward the pointer (up to a third of
 * the way) and springs back when the pointer leaves. The wrapper moves, never the button inside, so the button's own
 * press and hover styles keep working. Mouse only, and not under reduced motion.
 */
export function Magnetic({ children, strength = 0.32, className }: { children: ReactNode; strength?: number; className?: string }) {
  const wrap = useRef<HTMLSpanElement>(null);

  useGSAP(() => {
    const el = wrap.current;
    if (!el) return;
    const mm = gsap.matchMedia();
    mm.add(`${MOTION_OK} and ${FINE_POINTER}`, () => {
      const toX = gsap.quickTo(el, 'x', { duration: 0.6, ease: 'elastic.out(1, 0.4)' });
      const toY = gsap.quickTo(el, 'y', { duration: 0.6, ease: 'elastic.out(1, 0.4)' });
      const move = (e: PointerEvent) => {
        const r = el.getBoundingClientRect();
        toX((e.clientX - (r.left + r.width / 2)) * strength);
        toY((e.clientY - (r.top + r.height / 2)) * strength);
      };
      const leave = () => { toX(0); toY(0); };
      el.addEventListener('pointermove', move);
      el.addEventListener('pointerleave', leave);
      return () => {
        el.removeEventListener('pointermove', move);
        el.removeEventListener('pointerleave', leave);
        gsap.set(el, { x: 0, y: 0 });
      };
    });
    return () => mm.revert();
  }, { scope: wrap });

  return <span ref={wrap} className={`magnetic${className ? ` ${className}` : ''}`}>{children}</span>;
}
