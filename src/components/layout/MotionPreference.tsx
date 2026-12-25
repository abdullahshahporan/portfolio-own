'use client';

import { MotionConfig } from 'motion/react';
import { createContext, useContext, useMemo, useSyncExternalStore, type ReactNode } from 'react';

// Animation is reduced when the system asks for it (prefers-reduced-motion). There is no site switch.
const OS_QUERY = '(prefers-reduced-motion: reduce)';

const subscribeOs = (cb: () => void) => {
  const media = window.matchMedia(OS_QUERY);
  media.addEventListener('change', cb);
  return () => media.removeEventListener('change', cb);
};

const Ctx = createContext({ reduced: false });

export function MotionPreference({ children }: { children: ReactNode }) {
  const reduced = useSyncExternalStore(subscribeOs, () => window.matchMedia(OS_QUERY).matches, () => false);
  const value = useMemo(() => ({ reduced }), [reduced]);
  return (
    <Ctx.Provider value={value}>
      <MotionConfig reducedMotion="user">{children}</MotionConfig>
    </Ctx.Provider>
  );
}

export const useMotionPref = () => useContext(Ctx);
