'use client';

import { AnimatePresence, LayoutGroup, motion } from 'motion/react';
import { useState, useSyncExternalStore } from 'react';
import type { Project } from '@/data/projects';
import { cardSlot } from '@/lib/cardSlot';
import { ALL, applyFilter, filtersFor, type Filter } from '@/lib/filter';
import { cardLayout } from './CardRise';
import { ProjectCard } from './ProjectCard';

// The grid's column count, from the same breakpoints as its classes (md:grid-cols-2 lg:grid-cols-3), so each card
// knows its row and its place in the row (cardSlot). The server assumes three columns.
const TWO = '(min-width: 48rem)';
const THREE = '(min-width: 64rem)';
const subscribeColumns = (onChange: () => void) => {
  const queries = [TWO, THREE].map((q) => window.matchMedia(q));
  queries.forEach((q) => q.addEventListener('change', onChange));
  return () => queries.forEach((q) => q.removeEventListener('change', onChange));
};
const columnsNow = () => (window.matchMedia(THREE).matches ? 3 : window.matchMedia(TWO).matches ? 2 : 1);
const columnsOnServer = () => 3;

export function ProjectFilter({ projects, cardHeading = 2 }: { projects: Project[]; cardHeading?: 2 | 3 }) {
  const [filter, setFilter] = useState<Filter>(ALL);
  const filters = filtersFor(projects);
  const shown = applyFilter(projects, filter);
  const columns = useSyncExternalStore(subscribeColumns, columnsNow, columnsOnServer);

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
            {shown.map((p, i) => {
              const slot = cardSlot(i, columns);
              // A card whose way in changes (another column count, or a filter moving it to another row) starts
              // over, so it waits in its new starting place: motion does not re-read a variant when only `custom` changes.
              return (
                <motion.li key={p.slug} layout exit={{ opacity: 0, scale: 0.94, transition: { duration: 0.2 } }} transition={cardLayout}>
                  <ProjectCard key={`${slot.way}-${slot.narrow}`} project={p} headingLevel={cardHeading} slot={slot} />
                </motion.li>
              );
            })}
          </AnimatePresence>
        </motion.ul>
      )}
    </div>
  );
}
