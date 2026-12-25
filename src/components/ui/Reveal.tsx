'use client';

import { motion, type HTMLMotionProps, type Variants } from 'motion/react';
import { useRef } from 'react';
import { useReplayInView } from './useReplayInView';

type Props = HTMLMotionProps<'div'> & { delay?: number; as?: 'div' | 'li' | 'section' };

const rise: Variants = {
  hidden: { opacity: 0, y: 32, scale: 0.98, transition: { duration: 0 } },
  shown: (delay: number) => ({ opacity: 1, y: 0, scale: 1, transition: { duration: 0.75, delay, ease: [0.16, 1, 0.3, 1] } }),
};

// Content rises 32px and settles from 98% on the same soft landing as the project cards, every time it is
// scrolled to: it plays once 15% of it is on screen and resets, unseen, after it has left the screen entirely.
// A <noscript> rule in the layout keeps [data-reveal] visible when scripting is off; reduced motion drops the
// movement and keeps the fade (MotionConfig).
export function Reveal({ delay = 0, as = 'div', children, ...rest }: Props) {
  const Tag = motion[as] as typeof motion.div;
  const ref = useRef<HTMLDivElement>(null);
  const shown = useReplayInView(ref, 0.15);
  return (
    <Tag ref={ref} data-reveal="" custom={delay} variants={rise} initial="hidden" animate={shown ? 'shown' : 'hidden'} {...rest}>
      {children}
    </Tag>
  );
}
