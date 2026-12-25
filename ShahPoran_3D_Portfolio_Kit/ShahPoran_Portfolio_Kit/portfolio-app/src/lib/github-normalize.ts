export type Repo = {
  name: string;
  url: string;
  description: string | null;
  language: string | null;
  stars: number;
  pushedAt: string;
  fork: boolean;
};

type RawRepo = {
  name?: unknown; html_url?: unknown; description?: unknown; language?: unknown;
  stargazers_count?: unknown; pushed_at?: unknown; fork?: unknown; archived?: unknown;
};

const str = (v: unknown) => (typeof v === 'string' && v.trim() ? v : null);

// Keeps only well-formed, non-archived repositories, newest push first. Forks are kept but flagged.
export function normalizeRepos(raw: unknown): Repo[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .filter((r): r is RawRepo => typeof r === 'object' && r !== null)
    .filter((r) => r.archived !== true && str(r.name) && str(r.html_url) && str(r.pushed_at))
    .map((r) => ({
      name: str(r.name)!,
      url: str(r.html_url)!,
      description: str(r.description),
      language: str(r.language),
      stars: typeof r.stargazers_count === 'number' ? r.stargazers_count : 0,
      pushedAt: str(r.pushed_at)!,
      fork: r.fork === true,
    }))
    .sort((a, b) => b.pushedAt.localeCompare(a.pushedAt));
}

// Primary language per original repository, most common first. A count of repos, not a share of code.
export function languageCounts(repos: Repo[]): { language: string; count: number }[] {
  const counts = new Map<string, number>();
  for (const r of repos) if (!r.fork && r.language) counts.set(r.language, (counts.get(r.language) ?? 0) + 1);
  return [...counts].map(([language, count]) => ({ language, count }))
    .sort((a, b) => b.count - a.count || a.language.localeCompare(b.language));
}
