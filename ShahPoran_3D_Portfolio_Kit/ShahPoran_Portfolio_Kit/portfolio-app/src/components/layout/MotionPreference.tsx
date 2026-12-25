'use client';

import { MotionConfig } from 'motion/react';
import { createContext, useContext, useMemo, useSyncExternalStore, type ReactNode } from 'react';

// Animation is reduced when the OS asks for it or when the visitor turns it off with the site toggle.
// The toggle is stored in localStorage; an inline script in the layout applies it before first paint.
export const MOTION_KEY = 'motion';
const OS_QUERY = '(prefers-reduced-motion: reduce)';

const listeners = new Set<() => void>();
const readUserOff = () => {
  try { return localStorage.getItem(MOTION_KEY) === 'off'; } catch { return false; }
};
const subscribeUser = (cb: () => void) => { listeners.add(cb); return () => { listeners.delete(cb); }; };
const subscribeOs = (cb: () => void) => {
  const media = window.matchMedia(OS_QUERY);
  media.addEventListener('change', cb);
  return () => media.removeEventListener('change', cb);
};

function setUserOff(next: boolean) {
  document.documentElement.dataset.motion = next ? 'off' : 'on';
  try { localStorage.setItem(MOTION_KEY, next ? 'off' : 'on'); } catch { /* storage blocked: still applies this visit */ }
  listeners.forEach((cb) => cb());
}

type MotionPref = { reduced: boolean; userOff: boolean; toggle: () => void };
const Ctx = createContext<MotionPref>({ reduced: false, userOff: false, toggle: () => {} });

export function MotionPreference({ children }: { children: ReactNode }) {
  const userOff = useSyncExternalStore(subscribeUser, readUserOff, () => false);
  const osReduce = useSyncExternalStore(subscribeOs, () => window.matchMedia(OS_QUERY).matches, () => false);
  const value = useMemo(
    () => ({ reduced: userOff || osReduce, userOff, toggle: () => setUserOff(!readUserOff()) }),
    [userOff, osReduce],
  );
  return (
    <Ctx.Provider value={value}>
      <MotionConfig reducedMotion={userOff ? 'always' : 'user'}>{children}</MotionConfig>
    </Ctx.Provider>
  );
}

export const useMotionPref = () => useContext(Ctx);

export const motionInitScript = `try{if(localStorage.getItem('${MOTION_KEY}')==='off')document.documentElement.dataset.motion='off'}catch(e){}`;
