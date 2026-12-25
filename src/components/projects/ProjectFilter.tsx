'use client';

import { AnimatePresence, LayoutGroup, motion } from 'motion/react';
import { useState } from 'react';
import type { Project } from '@/data/projects';
import { ALL, applyFilter, filtersFor, type Filter } from '@/lib/filter';
import { rise, riseTransition } from './CardRise';
import { ProjectCard } from './ProjectCard';

export function ProjectFilter({ projects }: { projects: Project[] }) {
  const [filter, setFilter] = useState<Filter>(ALL);
  const filters = filtersFor(projects);
  const shown = applyFilter(projects, filter);

  return (
    <div className="grid gap-10">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <LayoutGroup id="filters">
          <div className="tabs" role="group" aria-label="Filter projects by category">
            {filters.map((f) => (
              <button key={f} type="button" className="tab" aria-pressed={filter === f} onClick={() => setFilter(f)}>
                {filter === f && <motion.span layoutId="tab-pill" className="tab-pill" transition={{ type: 'spring', stiffness: 420, damping: 34 }} />}
                <span>{f}</span>
              </button>
            ))}
          </div>
        </LayoutGroup>
        <p className="mono faint" aria-live="polite">
          {shown.length} {shown.length === 1 ? 'project' : 'projects'}{filter === ALL ? '' : ` in ${filter}`}
        </p>
      </div>

      {shown.length === 0 ? (
        <p className="panel p-8 muted">No projects in this category yet.</p>
      ) : (
        <motion.ul layout className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          <AnimatePresence mode="popLayout">
            {shown.map((p, i) => (
              <motion.li
                key={p.slug}
                layout
                data-reveal=""
                {...rise}
                exit={{ opacity: 0, scale: 0.94, transition: { duration: 0.2 } }}
                transition={riseTransition(i)}
              >
                <ProjectCard project={p} headingLevel={2} />
              </motion.li>
            ))}
          </AnimatePresence>
        </motion.ul>
      )}
    </div>
  );
}
