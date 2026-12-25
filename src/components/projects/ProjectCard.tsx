'use client';

import Link from 'next/link';
import { motion, useMotionValue, useSpring, useTransform } from 'motion/react';
import type { PointerEvent } from 'react';
import type { Project } from '@/data/projects';
import { ExternalIcon, GitHubIcon } from '@/components/ui/Icons';
import { useMotionPref } from '@/components/layout/MotionPreference';
import { useTouchLight } from '@/components/ui/useTouchLight';
import { ProjectVisual } from './ProjectVisual';

// Highlight: a mouse gets a ±3° tilt and an edge light that follows it; a finger lights the card where it
// lands (useTouchLight) and presses it in slightly; keyboard focus gets the outline and edge light, never the tilt.
// The lift and glow themselves are CSS, shared by :hover, :focus-within and [data-lit].
export function ProjectCard({ project, headingLevel = 3 }: { project: Project; headingLevel?: 2 | 3 }) {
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
  const Heading = headingLevel === 2 ? 'h2' : 'h3';
  const pending = project.pending.includes('Feature list');

  return (
    <motion.article
      className="card"
      data-lit={lit}
      {...handlers}
      onPointerMove={onMove}
      onPointerLeave={onLeave}
      whileTap={reduced ? undefined : { scale: 0.985 }}
      // Resting values under reduced motion; dropping the style would leave the last tilt in place.
      style={{ rotateX: reduced ? 0 : rotateX, rotateY: reduced ? 0 : rotateY, transformPerspective: 900 }}
    >
      <div className="card-media"><ProjectVisual project={project} sizes="(min-width: 1024px) 30vw, (min-width: 768px) 45vw, 92vw" /></div>
      <div className="card-body">
        <div className="flex flex-wrap items-center gap-2">
          <span className="badge">{project.category}</span>
          <span className="mono faint">{project.year}</span>
          {pending && <span className="badge badge-pending">Details pending</span>}
        </div>
        <Heading className="card-title">
          <Link href={`/projects/${project.slug}`}>{project.title}</Link>
        </Heading>
        <p className="muted text-[0.975rem]">{project.summary}</p>
        <ul className="flex flex-wrap gap-2" aria-label="Technologies">
          {project.stack.slice(0, 4).map((t) => <li key={t} className="chip">{t}</li>)}
          {project.stack.length > 4 && <li className="chip">+{project.stack.length - 4}</li>}
        </ul>
        <div className="card-links">
          <a href={project.repo} target="_blank" rel="noreferrer" className="text-link">
            <GitHubIcon width={16} height={16} />Source<span className="sr-only"> code for {project.title} on GitHub</span>
          </a>
          {project.demo && (
            <a href={project.demo} target="_blank" rel="noreferrer" className="text-link">
              <ExternalIcon width={16} height={16} />Live site<span className="sr-only"> of {project.title}</span>
            </a>
          )}
        </div>
      </div>
    </motion.article>
  );
}
