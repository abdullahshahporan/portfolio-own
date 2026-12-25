'use client';

import { useEffect, useRef, useState, type PointerEvent } from 'react';

const LINGER = 600; // ms the highlight stays after the finger lifts, so a quick tap is still seen

/**
 * Highlight for touch and pen. A mouse gets the same look from :hover in CSS; this covers fingers, which
 * have no hover. The glow starts where the finger lands and stays on while it is down, including when the
 * touch turns into a scroll, then fades shortly after.
 */
export function useTouchLight() {
  const [lit, setLit] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);

  const onPointerDown = (e: PointerEvent<HTMLElement>) => {
    if (e.pointerType === 'mouse') return;
    const r = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty('--mx', `${((e.clientX - r.left) / r.width) * 100}%`);
    e.currentTarget.style.setProperty('--my', `${((e.clientY - r.top) / r.height) * 100}%`);
    clearTimeout(timer.current);
    setLit(true);
  };
  const release = () => {
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setLit(false), LINGER);
  };

  return { lit, handlers: { onPointerDown, onPointerUp: release, onPointerCancel: release } };
}
