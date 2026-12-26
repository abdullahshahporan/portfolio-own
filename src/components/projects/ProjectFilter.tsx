'use client';

import { AnimatePresence, LayoutGroup, motion } from 'motion/react';
import { useRef, useState, useSyncExternalStore } from 'react';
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

/**
 * On phones the full list is six screens long, so "All" first shows three different kinds of work (the KUET system,
 * the S++ compiler, the MRT ticketing app) and a button for the rest. The hiding is CSS (globals.css, .project-grid),
 * so the server and the phone render the same list; a category filter always searches all of them. The filter and
 * "show all" last for the tab, so coming back from a case study finds the list as it was left.
 * On phones those three lead the list, collapsed or not, so "Show all" adds the rest below them, where the visitor is
 * looking, and never above (where the page would push the cards already read out of view).
 */
const PHONE_PICKS = new Set(['kuet-cse-automation-web-portal', 's-plus-plus-compiler', 'mrt-ticketing-system']);
const VIEW_KEY = 'projects-view';
type View = { filter: Filter; all: boolean };
const subscribeNever = () => () => {};
const readView = () => {
  try { return sessionStorage.getItem(VIEW_KEY); } catch { return null; }
};
const parseView = (raw: string | null, filters: Filter[]): View => {
  try {
    const v = raw ? (JSON.parse(raw) as Partial<View>) : {};
    return { filter: filters.includes(v.filter as Filter) ? (v.filter as Filter) : ALL, all: v.all === true };
  } catch {
    return { filter: ALL, all: false };
  }
};

export function ProjectFilter({ projects, cardHeading = 2 }: { projects: Project[]; cardHeading?: 2 | 3 }) {
  const filters = filtersFor(projects);
  const stored = useSyncExternalStore(subscribeNever, readView, () => null);
  const [picked, setPicked] = useState<View | null>(null);
  const view = picked ?? parseView(stored, filters);
  const { filter } = view;
  const collapsed = filter === ALL && !view.all;
  const columns = useSyncExternalStore(subscribeColumns, columnsNow, columnsOnServer);
  const filtered = applyFilter(projects, filter);
  const shown = filter === ALL && columns === 1
    ? [...filtered.filter((p) => PHONE_PICKS.has(p.slug)), ...filtered.filter((p) => !PHONE_PICKS.has(p.slug))]
    : filtered;
  const list = useRef<HTMLUListElement>(null);

  const change = (next: View) => {
    setPicked(next);
    try { sessionStorage.setItem(VIEW_KEY, JSON.stringify(next)); } catch { /* storage blocked: the view lasts for this page */ }
  };

  const showAll = () => {
    change({ ...view, all: true });
    // The button goes away, so focus moves to the first card it revealed.
    requestAnimationFrame(() => list.current?.querySelector<HTMLElement>('li:not([data-pick]) .card-title a')?.focus({ preventScroll: true }));
  };

  return (
    <div className="grid gap-10">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <LayoutGroup id="filters">
          <div className="tabs" role="group" aria-label="Filter projects by category">
            {filters.map((f) => (
              <button key={f} type="button" className="tab" aria-pressed={filter === f} onClick={() => change({ ...view, filter: f })}>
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
        <motion.ul ref={list} layout className="project-grid grid gap-6 md:grid-cols-2 lg:grid-cols-3" data-collapsed={collapsed}>
          <AnimatePresence mode="popLayout">
            {shown.map((p, i) => {
              const slot = cardSlot(i, columns);
              // A card whose way in changes (another column count, or a filter moving it to another row) starts
              // over, so it waits in its new starting place: motion does not re-read a variant when only `custom` changes.
              return (
                <motion.li
                  key={p.slug}
                  layout
                  data-pick={PHONE_PICKS.has(p.slug) || undefined}
                  exit={{ opacity: 0, scale: 0.94, transition: { duration: 0.2 } }}
                  transition={cardLayout}
                >
                  <ProjectCard key={`${slot.way}-${slot.narrow}`} project={p} headingLevel={cardHeading} slot={slot} />
                </motion.li>
              );
            })}
          </AnimatePresence>
        </motion.ul>
      )}

      {collapsed && (
        <button type="button" className="btn btn-ghost show-all needs-js" onClick={showAll}>
          Show all {projects.length} projects
        </button>
      )}
    </div>
  );
}
