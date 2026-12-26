'use client';

import Link from 'next/link';
import { motion, useMotionValue, useSpring, useTransform } from 'motion/react';
import { useRef, type PointerEvent } from 'react';
import type { Project } from '@/data/projects';
import { ExternalIcon, GitHubIcon } from '@/components/ui/Icons';
import { useMotionPref } from '@/components/layout/MotionPreference';
import { useReplayInView } from '@/components/ui/useReplayInView';
import { useTouchLight } from '@/components/ui/useTouchLight';
import { cardSlot, type CardSlot } from '@/lib/cardSlot';
import { cardArt, cardBody, cardChip, cardChips, cardCurtain, cardLine, cardRise } from './CardRise';
import { ProjectVisual } from './ProjectVisual';

// Highlight: a mouse gets a ±3° tilt and an edge light that follows it; a finger lights the card where it
// lands (useTouchLight) and presses it in slightly; keyboard focus gets the outline and edge light, never the tilt.
// The lift and glow themselves are CSS, shared by :hover, :focus-within and [data-lit], and so is the border beam: a
// light that runs round the card's edge while it is highlighted.
// Entrance: every time the card is scrolled to, it comes in the way its row does and its parts follow (see CardRise).
const FIRST_SLOT = cardSlot(0, 3);

export function ProjectCard({ project, headingLevel = 3, slot = FIRST_SLOT }: { project: Project; headingLevel?: 2 | 3; slot?: CardSlot }) {
  const card = useRef<HTMLElement>(null);
  const shown = useReplayInView(card);
  const { reduced } = useMotionPref();
  const { lit, handlers } = useTouchLight();
  const x = useMotionValue(0.5);
  const y = useMotionValue(0.5);
  const spring = { stiffness: 260, damping: 26, mass: 0.6 };
  const rotateX = useSpring(useTransform(y, [0, 1], [3, -3]), spring);
  const rotateY = useSpring(useTransform(x, [0, 1], [-3, 3]), spring);

  const onMove = (e: PointerEvent<HTMLElement>) => {
    if (e.pointerType !== 'mouse') return;
    const r = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width;
    const py = (e.clientY - r.top) / r.height;
    e.currentTarget.style.setProperty('--mx', `${px * 100}%`);
    e.currentTarget.style.setProperty('--my', `${py * 100}%`);
    if (!reduced) { x.set(px); y.set(py); }
  };
  const onLeave = () => { x.set(0.5); y.set(0.5); };
  const Heading = headingLevel === 2 ? motion.h2 : motion.h3;

  return (
    <motion.article
      ref={card}
      className="card"
      data-reveal=""
      custom={slot}
      variants={cardRise}
      initial="hidden"
      animate={shown ? 'shown' : 'hidden'}
      data-lit={lit}
      {...handlers}
      onPointerMove={onMove}
      onPointerLeave={onLeave}
      whileTap={reduced ? undefined : { scale: 0.985 }}
      // Resting values under reduced motion; dropping the style would leave the last tilt in place.
      style={{ rotateX: reduced ? 0 : rotateX, rotateY: reduced ? 0 : rotateY, transformPerspective: 900 }}
    >
      <span className="card-beam needs-js" aria-hidden="true" />
      <div className="card-media">
        <motion.div className="card-art" data-reveal="" variants={cardArt}>
          <ProjectVisual project={project} sizes="(min-width: 1024px) 30vw, (min-width: 768px) 45vw, 92vw" />
        </motion.div>
        <motion.span className="card-curtain needs-js" aria-hidden="true" variants={cardCurtain} />
      </div>
      <motion.div className="card-body" variants={cardBody}>
        <motion.div className="flex flex-wrap items-center gap-2" data-reveal="" variants={cardLine}>
          <span className="badge">{project.category}</span>
          <span className="mono faint">{project.year}</span>
        </motion.div>
        <Heading className="card-title" data-reveal="" variants={cardLine}>
          <Link href={`/projects/${project.slug}`}>{project.title}</Link>
        </Heading>
        <motion.p className="muted text-[0.975rem]" data-reveal="" variants={cardLine}>{project.summary}</motion.p>
        <motion.ul className="flex flex-wrap gap-2" aria-label="Technologies" variants={cardChips}>
          {project.stack.slice(0, 4).map((t) => <motion.li key={t} className="chip" data-reveal="" variants={cardChip}>{t}</motion.li>)}
          {project.stack.length > 4 && <motion.li className="chip" data-reveal="" variants={cardChip}>+{project.stack.length - 4}</motion.li>}
        </motion.ul>
        <motion.div className="card-links" data-reveal="" variants={cardLine}>
          <a href={project.repo} target="_blank" rel="noreferrer" className="text-link">
            <GitHubIcon width={16} height={16} />Source<span className="sr-only"> code for {project.title} on GitHub</span>
          </a>
          {project.demo && (
            <a href={project.demo} target="_blank" rel="noreferrer" className="text-link">
              <ExternalIcon width={16} height={16} />Live site<span className="sr-only"> of {project.title}</span>
            </a>
          )}
        </motion.div>
      </motion.div>
    </motion.article>
  );
}
