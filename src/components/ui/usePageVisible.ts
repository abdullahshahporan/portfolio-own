'use client';

import { useSyncExternalStore } from 'react';

const subscribe = (cb: () => void) => {
  document.addEventListener('visibilitychange', cb);
  return () => document.removeEventListener('visibilitychange', cb);
};

/** False while the tab is hidden, so timed playback can stop. Also right for a page that loads in a background tab. */
export const usePageVisible = () => useSyncExternalStore(subscribe, () => !document.hidden, () => true);
