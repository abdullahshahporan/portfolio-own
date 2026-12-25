import type { Category, Project } from '@/data/projects';

export const ALL = 'All' as const;
export type Filter = Category | typeof ALL;

const ORDER: Category[] = ['Full-stack', 'Mobile', 'Academic'];

// Tabs appear only for categories that have at least one project.
export function filtersFor(list: Pick<Project, 'category'>[]): Filter[] {
  const present = new Set(list.map((p) => p.category));
  return [ALL, ...ORDER.filter((c) => present.has(c))];
}

export function applyFilter<T extends Pick<Project, 'category'>>(list: T[], filter: Filter): T[] {
  return filter === ALL ? list : list.filter((p) => p.category === filter);
}
