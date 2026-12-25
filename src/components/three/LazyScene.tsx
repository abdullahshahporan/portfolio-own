'use client';

import { useCallback, useRef, useState, useSyncExternalStore, type ComponentType, type RefObject } from 'react';
import { useMotionPref } from '@/components/layout/MotionPreference';
import { CanvasBoundary, useIdleEnv, useOnScreen, useWindowPointer } from './gate';

export type SceneProps = {
  active: boolean;
  lowPower: boolean;
  reduced: boolean;
  onReady: () => void;
  pointer: RefObject<[number, number]>;
  /** The div over the canvas, for HTML labels: a fixed target so they never remount when R3F connects events. */
  overlay: RefObject<HTMLDivElement | null>;
};

function useMedia(query: string | undefined) {
  return useSyncExternalStore(
    (cb) => {
      if (!query) return () => {};
      const m = window.matchMedia(query);
      m.addEventListener('change', cb);
      return () => m.removeEventListener('change', cb);
    },
    () => (query ? window.matchMedia(query).matches : true),
    () => false,
  );
}

type Props = { Scene: ComponentType<SceneProps>; className?: string; media?: string };

// Decorative 3D view for a page. The canvas module loads only after the page is idle, renders only on screen,
// shows a still frame under reduced motion, and leaves the CSS backdrop in place if WebGL is missing or fails.
/** `media`: only create the canvas while this query matches, so a scene hidden on phones costs phones nothing. */
export function LazyScene({ Scene, className = '', media }: Props) {
  const { reduced } = useMotionPref();
  const wanted = useMedia(media);
  const holder = useRef<HTMLDivElement>(null);
  const overlay = useRef<HTMLDivElement>(null);
  const env = useIdleEnv();
  const active = useOnScreen(holder);
  const pointer = useWindowPointer();
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
  const onReady = useCallback(() => setReady(true), []);
  const onError = useCallback(() => setFailed(true), []);
  const show = wanted && Boolean(env?.webgl) && !failed;

  return (
    <div ref={holder} className={`scene ${className}`} data-ready={show && ready} aria-hidden="true">
      {show && env && (
        <div ref={overlay} className="scene-canvas">
          <CanvasBoundary onError={onError}>
            <Scene active={active} lowPower={env.lowPower} reduced={reduced} onReady={onReady} pointer={pointer} overlay={overlay} />
          </CanvasBoundary>
        </div>
      )}
    </div>
  );
}
