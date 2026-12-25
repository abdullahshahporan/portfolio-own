'use client';

import dynamic from 'next/dynamic';
import Image from 'next/image';
import type { MotionValue } from 'motion/react';
import { useCallback, useRef, useState } from 'react';
import { useMotionPref } from '@/components/layout/MotionPreference';
import { CanvasBoundary, useIdleEnv, useOnScreen, useWindowPointer } from './gate';

// The canvas module (three, R3F, drei) is split out and only requested after the page is idle.
const CoreCanvas = dynamic(() => import('./CoreCanvas'), { ssr: false });

/** `paused`: stop rendering frames (the desktop core has faded out), without unloading the canvas. */
type Props = { progress: MotionValue<number>; priority?: boolean; paused?: boolean };

export function CoreStage({ progress, priority = false, paused = false }: Props) {
  const { reduced } = useMotionPref();
  const holder = useRef<HTMLDivElement>(null);
  const pointer = useWindowPointer();
  const env = useIdleEnv();
  const onScreen = useOnScreen(holder);
  const active = onScreen && !paused;
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);

  const onReady = useCallback(() => setReady(true), []);
  const onError = useCallback(() => setFailed(true), []);
  const show3d = Boolean(env?.webgl) && !reduced && !failed;

  return (
    <div ref={holder} className="core-stage" data-ready={show3d && ready}>
      <div className="core-floor" aria-hidden="true" />
      <div className="poster">
        <Image
          src="/images/core-assembled.webp"
          alt="Graphite computational core: eight alloy modules standing slightly apart around a glowing glass centre etched with SP"
          width={1054}
          height={1054}
          priority={priority}
          sizes="(min-width: 1024px) 40vw, 90vw"
        />
      </div>
      {show3d && env && (
        <div className="canvas-layer" aria-hidden="true">
          <CanvasBoundary onError={onError}>
            <CoreCanvas progress={progress} pointer={pointer} active={active} lowPower={env.lowPower} onReady={onReady} />
          </CanvasBoundary>
        </div>
      )}
    </div>
  );
}
