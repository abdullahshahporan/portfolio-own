'use client';

// GSAP for the scroll choreography and the kinetic type, registered once. Motion (motion/react) keeps the component
// entrances and hover springs; the two never drive the same element (GSAP takes outer wrappers, Motion inner ones).
import gsap from 'gsap';
import { ScrambleTextPlugin } from 'gsap/ScrambleTextPlugin';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import { useGSAP } from '@gsap/react';

gsap.registerPlugin(useGSAP, ScrollTrigger, SplitText, ScrambleTextPlugin);

/** For gsap.matchMedia: run the motion only when the system has not asked for less of it. */
export const MOTION_OK = '(prefers-reduced-motion: no-preference)';
/** A mouse or trackpad: magnetic pulls and hover-only effects. */
export const FINE_POINTER = '(hover: hover) and (pointer: fine)';

export { gsap, ScrollTrigger, SplitText, useGSAP };
