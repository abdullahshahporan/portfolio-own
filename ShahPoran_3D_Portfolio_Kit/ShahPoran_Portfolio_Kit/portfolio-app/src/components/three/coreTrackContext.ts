'use client';

import { createContext, useContext, type RefObject } from 'react';
import type { MotionValue } from 'motion/react';

/** Lets the content after the hero (the skill cards) fly out of the core on desktop. */
export type CoreTrackState = {
  /** Scroll progress through the hero track, 0 to 1. */
  progress: MotionValue<number>;
  /** The element that holds the core, to find where the cards start from. */
  stage: RefObject<HTMLDivElement | null>;
};

export const CoreTrackContext = createContext<CoreTrackState | null>(null);
export const useCoreTrack = () => useContext(CoreTrackContext);
