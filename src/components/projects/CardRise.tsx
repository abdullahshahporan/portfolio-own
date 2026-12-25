import type { Transition, Variants } from 'motion/react';
import type { CardSlot } from '@/lib/cardSlot';

const EXPO = [0.16, 1, 0.3, 1] as const; // a long, soft landing
const SETTLE = [0.25, 0.46, 0.45, 0.94] as const; // ease-out-quad: the zoom is still easing back after the curtain
const RESET = { duration: 0 } as const; // back to the start while the card is off screen, unseen
const SLIDE = 150; // px a side-entering card travels; less on one column, where the card fills the width
const SLIDE_NARROW = 60;

/**
 * Scroll entrance for a project card. It plays every time the visitor scrolls to the card: once a quarter of the
 * card is on screen, and it resets after the card has left the screen entirely (useReplayInView). Three layers:
 * 1. the card comes into place the way its row does (cardSlot): from the left, rising from below, or from the
 *    right, row after row; inside a row the cards arrive one at a time, left to right;
 * 2. a curtain lifts off its picture while the picture eases back from a slight zoom;
 * 3. the words follow one line at a time, the tech chips one by one.
 * Every part shares the card's in-view state through motion variants: the <article> in ProjectCard sets it (with
 * its slot as `custom`) and its parts only name their two states. The tilt owns rotateX and rotateY, so the
 * entrance turns the card only in its own plane. All timing lives here in the parents' orchestration
 * (delayChildren, staggerChildren), because a part's own delay would replace the stagger it inherits.
 * Reduced motion keeps only the fades (MotionConfig). Without JS, [data-reveal] keeps everything visible and the
 * curtain is .needs-js, so it is never drawn.
 */
export const cardRise: Variants = {
  hidden: ({ way, narrow }: CardSlot) => {
    if (way === 'rise') return { opacity: 0, x: 0, y: narrow ? 70 : 110, rotate: 0, scale: 0.84, transition: RESET };
    const side = way === 'left' ? -1 : 1;
    return { opacity: 0, x: side * (narrow ? SLIDE_NARROW : SLIDE), y: 0, rotate: side * 4, scale: 0.94, transition: RESET };
  },
  shown: ({ delay }: CardSlot) => ({
    opacity: 1, x: 0, y: 0, rotate: 0, scale: 1,
    transition: { duration: 0.9, delay, ease: EXPO, delayChildren: delay + 0.1 },
  }),
};

export const cardArt: Variants = {
  hidden: { scale: 1.16, transition: RESET },
  shown: { scale: 1, transition: { duration: 1.8, ease: SETTLE } },
};

export const cardCurtain: Variants = {
  hidden: { scaleY: 1, transition: RESET },
  shown: { scaleY: 0, transition: { duration: 1, ease: EXPO } },
};

export const cardBody: Variants = {
  hidden: {},
  shown: { transition: { delayChildren: 0.15, staggerChildren: 0.06 } },
};

export const cardLine: Variants = {
  hidden: { opacity: 0, y: 14, transition: RESET },
  shown: { opacity: 1, y: 0, transition: { duration: 0.55, ease: EXPO } },
};

export const cardChips: Variants = {
  hidden: {},
  shown: { transition: { staggerChildren: 0.045 } },
};

export const cardChip: Variants = {
  hidden: { opacity: 0, y: 8, scale: 0.92, transition: RESET },
  shown: { opacity: 1, y: 0, scale: 1, transition: { duration: 0.4, ease: EXPO } },
};

/** Cards slide to their new places when the filter changes. */
export const cardLayout: Transition = { layout: { duration: 0.35, ease: [0.22, 1, 0.36, 1] } };
