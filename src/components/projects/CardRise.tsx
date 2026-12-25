'use client';

import { motion, type HTMLMotionProps } from 'motion/react';

const EASE = [0.22, 1, 0.36, 1] as const; // --ease-out

/**
 * Scroll entrance for a project card: it rises from below and tips up from a slight backward lean.
 * Cards in a row stagger by 90 ms (three columns at most, so the whole row lands within 0.8 s).
 * Reduced motion keeps only the fade (MotionConfig); without JS, [data-reveal] keeps it visible.
 */
export const rise = {
  initial: { opacity: 0, y: 56, scale: 0.94, rotateX: 12 },
  whileInView: { opacity: 1, y: 0, scale: 1, rotateX: 0 },
  viewport: { once: true, amount: 0.15 },
  style: { transformPerspective: 1100, transformOrigin: '50% 100%' },
};
export const riseTransition = (index: number) => ({
  duration: 0.6,
  delay: (index % 3) * 0.09,
  ease: EASE,
  layout: { duration: 0.35, ease: EASE },
});

export function CardRise({ index, ...rest }: HTMLMotionProps<'li'> & { index: number }) {
  return <motion.li data-reveal="" {...rise} transition={riseTransition(index)} {...rest} />;
}
