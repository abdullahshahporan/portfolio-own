'use client';

import { useState, type ReactNode } from 'react';
import { PauseIcon, PlayIcon } from '@/components/ui/Icons';

// The recorded walkthrough is a 1.6 MB animated image, so it loads only when the visitor presses play.
export function Walkthrough({ still, src, alt }: { still: ReactNode; src: string; alt: string }) {
  const [playing, setPlaying] = useState(false);
  return (
    <>
      {playing ? (
        // eslint-disable-next-line @next/next/no-img-element -- animated WebP must bypass the image optimizer
        <img src={src} alt={alt} className="absolute inset-0 h-full w-full object-cover object-top" />
      ) : still}
      <button
        type="button"
        className="btn btn-ghost absolute bottom-4 left-4 z-[3] backdrop-blur"
        aria-pressed={playing}
        onClick={() => setPlaying((p) => !p)}
      >
        {playing ? <PauseIcon /> : <PlayIcon />}
        {playing ? 'Show still' : 'Play walkthrough'}
      </button>
    </>
  );
}
