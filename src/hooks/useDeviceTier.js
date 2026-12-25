import { useEffect, useState } from 'react';

/**
 * Detects rendering capability once and keeps it in sync with viewport changes.
 * Every 3D scene reads this to decide particle counts, geometry detail and DPR,
 * so mobile/low-power devices stay at a smooth 60fps.
 */
function detectWebGL() {
  if (typeof window === 'undefined') return false;
  try {
    const canvas = document.createElement('canvas');
    return Boolean(window.WebGLRenderingContext && (canvas.getContext('webgl2') || canvas.getContext('webgl')));
  } catch {
    return false;
  }
}

let webglSupport;

function readTier() {
  if (typeof window === 'undefined') {
    return { isMobile: false, isLowPower: false, reducedMotion: false, finePointer: false, webgl: false, tier: 'high' };
  }
  if (webglSupport === undefined) webglSupport = detectWebGL();
  const isMobile = window.matchMedia('(max-width: 767px)').matches;
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const cores = navigator.hardwareConcurrency || 4;
  const memory = navigator.deviceMemory || 4;
  const isLowPower = cores <= 2 || memory <= 2;
  const tier = isMobile || isLowPower ? 'low' : 'high';
  return { isMobile, isLowPower, reducedMotion, finePointer, webgl: webglSupport, tier };
}

export default function useDeviceTier() {
  const [state, setState] = useState(readTier);

  useEffect(() => {
    const queries = [
      window.matchMedia('(max-width: 767px)'),
      window.matchMedia('(prefers-reduced-motion: reduce)'),
      window.matchMedia('(hover: hover) and (pointer: fine)'),
    ];
    const sync = () => setState(readTier());
    queries.forEach((query) => query.addEventListener('change', sync));
    return () => queries.forEach((query) => query.removeEventListener('change', sync));
  }, []);

  return state;
}
