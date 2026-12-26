'use client';

import { motion, type HTMLMotionProps, type Variants } from 'motion/react';
import { useRef } from 'react';
import { useReplayInView } from './useReplayInView';

type From = 'up' | 'left' | 'right';
type Props = HTMLMotionProps<'div'> & { delay?: number; from?: From; as?: 'div' | 'li' | 'section' };

const start: Record<From, { x: number; y: number }> = {
  up: { x: 0, y: 32 },
  left: { x: -64, y: 0 },
  right: { x: 64, y: 0 },
};

const rise: Variants = {
  hidden: ({ from }: { from: From }) => ({ opacity: 0, ...start[from], scale: 0.98, transition: { duration: 0 } }),
  shown: ({ delay }: { delay: number }) => ({
    opacity: 1, x: 0, y: 0, scale: 1, transition: { duration: 0.75, delay, ease: [0.16, 1, 0.3, 1] },
  }),
};

// Content comes in on the same soft landing as the project cards, every time it is scrolled to: it rises 32px,
// or slides 64px in from the left or the right, and settles from 98%. It plays once 15% of it is on screen and
// resets, unseen, after it has left the screen entirely. The page clips sideways overflow, so a slide never
// widens it. A <noscript> rule in the layout keeps [data-reveal] visible when scripting is off; reduced motion
// drops the movement and keeps the fade (MotionConfig).
export function Reveal({ delay = 0, from = 'up', as = 'div', children, ...rest }: Props) {
  const Tag = motion[as] as typeof motion.div;
  const ref = useRef<HTMLDivElement>(null);
  const shown = useReplayInView(ref, 0.15);
  return (
    <Tag ref={ref} data-reveal="" custom={{ delay, from }} variants={rise} initial="hidden" animate={shown ? 'shown' : 'hidden'} {...rest}>
      {children}
    </Tag>
  );
}
