import 'server-only';
import { cacheLife } from 'next/cache';
import { site } from '@/data/site';
import { normalizeRepos, type Repo } from './github-normalize';

export type GitHubSnapshot =
  | { ok: true; repos: Repo[]; fetchedAt: string }
  | { ok: false; reason: string; fetchedAt: string };

// Public repositories, fetched on the server and cached. The public API allows 60 requests an hour per IP;
// an optional GITHUB_TOKEN (server-only, read-only scope) raises that. The token never reaches the client.
export async function getGitHubSnapshot(): Promise<GitHubSnapshot> {
  'use cache';
  const fetchedAt = new Date().toISOString();
  try {
    const headers: Record<string, string> = { Accept: 'application/vnd.github+json', 'User-Agent': 'portfolio-site' };
    if (process.env.GITHUB_TOKEN) headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
    const res = await fetch(
      `https://api.github.com/users/${site.githubUser}/repos?per_page=100&sort=pushed&type=owner`,
      { headers, signal: AbortSignal.timeout(8000) },
    );
    if (!res.ok) {
      cacheLife('minutes');
      return { ok: false, reason: res.status === 403 || res.status === 429 ? 'rate limited' : `HTTP ${res.status}`, fetchedAt };
    }
    cacheLife('hours');
    return { ok: true, repos: normalizeRepos(await res.json()), fetchedAt };
  } catch {
    cacheLife('minutes');
    return { ok: false, reason: 'network error', fetchedAt };
  }
}
