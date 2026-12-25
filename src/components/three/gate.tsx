'use client';

import { Component, useEffect, useRef, useState, type ReactNode, type RefObject } from 'react';

// Shared rules for every WebGL view on the site: decide after the page is idle, render only while on screen
// and the tab is visible, follow fine pointers only, and fall back quietly when WebGL fails.

export class CanvasBoundary extends Component<{ children: ReactNode; onError: () => void }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  componentDidCatch() { this.props.onError(); }
  render() { return this.state.failed ? null : this.props.children; }
}

export function webglAvailable() {
  try {
    const canvas = document.createElement('canvas');
    return Boolean(canvas.getContext('webgl2') ?? canvas.getContext('webgl'));
  } catch {
    return false;
  }
}

export function isLowPower() {
  const nav = navigator as Navigator & { deviceMemory?: number };
  return window.matchMedia('(max-width: 767px)').matches || (nav.deviceMemory ?? 8) <= 4 || (navigator.hardwareConcurrency ?? 8) <= 4;
}

export type SceneEnv = { webgl: boolean; lowPower: boolean };

/** Null until the browser is idle (plus `delay` ms), then the WebGL decision. */
export function useIdleEnv(delay = 0) {
  const [env, setEnv] = useState<SceneEnv | null>(null);
  useEffect(() => {
    let idle = 0;
    const hasIdle = 'requestIdleCallback' in window;
    const decide = () => setEnv({ webgl: webglAvailable(), lowPower: isLowPower() });
    // Without requestIdleCallback (Safari), wait at least 300 ms so the HTML paints first.
    const timer = setTimeout(() => {
      if (hasIdle) idle = window.requestIdleCallback(decide, { timeout: 1500 });
      else decide();
    }, hasIdle ? delay : Math.max(delay, 300));
    return () => { clearTimeout(timer); if (idle) window.cancelIdleCallback(idle); };
  }, [delay]);
  return env;
}

/** True while the element is near the viewport and the tab is visible. */
export function useOnScreen(ref: RefObject<HTMLElement | null>, rootMargin = '120px') {
  const [active, setActive] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    let onscreen = false;
    const update = () => setActive(onscreen && !document.hidden);
    const observer = new IntersectionObserver(([entry]) => { onscreen = entry.isIntersecting; update(); }, { rootMargin });
    observer.observe(el);
    document.addEventListener('visibilitychange', update);
    return () => { observer.disconnect(); document.removeEventListener('visibilitychange', update); };
  }, [ref, rootMargin]);
  return active;
}

/** Window pointer in -1..1 on fine pointers; stays at 0,0 on touch so touch never drives a model. */
export function useWindowPointer() {
  const pointer = useRef<[number, number]>([0, 0]);
  useEffect(() => {
    if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return undefined;
    const onMove = (e: PointerEvent) => {
      pointer.current = [(e.clientX / window.innerWidth) * 2 - 1, (e.clientY / window.innerHeight) * 2 - 1];
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    return () => window.removeEventListener('pointermove', onMove);
  }, []);
  return pointer;
}

/** R3F frameloop for a view: stopped off screen, a single still frame under reduced motion. */
export const frameloopFor = (active: boolean, reduced: boolean) => (!active ? 'never' : reduced ? 'demand' : 'always') as 'never' | 'demand' | 'always';
