'use client';

import { useEffect, useRef, useState, type ReactNode } from 'react';
import { useMotionPref } from '@/components/layout/MotionPreference';
import { PauseIcon, PlayIcon } from '@/components/ui/Icons';

// The recorded walkthrough, a 1.6 MB animated image. It plays by itself (it is silent) once 60% of the frame is on
// screen, and the still comes back once less than a fifth is left, so it loads only when someone reaches it. Under
// reduced motion it waits for Play. An animated image cannot stop on a frame, so the control says what it really does:
// show the recording, or show the still. It sits on a solid dark bar, readable over the bright sign-in screen.
export function Walkthrough({ still, src, alt }: { still: ReactNode; src: string; alt: string }) {
  const { reduced } = useMotionPref();
  const box = useRef<HTMLDivElement>(null);
  // The visitor's own choice; null means automatic.
  const [choice, setChoice] = useState<boolean | null>(null);
  const [near, setNear] = useState(false);

  useEffect(() => {
    const el = box.current;
    if (!el) return undefined;
    const io = new IntersectionObserver(
      ([e]) => setNear((was) => (e.intersectionRatio >= 0.6 ? true : e.intersectionRatio < 0.2 ? false : was)),
      { threshold: [0, 0.2, 0.6, 1] },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const moving = choice ?? (!reduced && near);

  return (
    <div ref={box} className="absolute inset-0">
      {moving ? (
        // eslint-disable-next-line @next/next/no-img-element -- animated WebP must bypass the image optimizer
        <img src={src} alt={alt} className="absolute inset-0 h-full w-full object-cover object-top" />
      ) : still}
      <div className="walk-bar">
        <span className="walk-state" aria-live="polite">{moving ? 'Screen recording' : 'Sign-in screen'}</span>
        <button type="button" className="walk-btn" aria-pressed={moving} onClick={() => setChoice(!moving)}>
          {moving ? <PauseIcon /> : <PlayIcon />}
          {moving ? 'Show still' : 'Play recording'}
        </button>
      </div>
    </div>
  );
}
