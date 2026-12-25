import { site } from '@/data/site';
import { getGitHubSnapshot } from '@/lib/github';
import { languageCounts } from '@/lib/github-normalize';
import { GitHubIcon } from '@/components/ui/Icons';
import { Reveal, SectionHead } from '@/components/ui/Reveal';

const day = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });
const fmt = (iso: string) => day.format(new Date(iso));

export async function GitHubActivity() {
  const snap = await getGitHubSnapshot();
  return (
    <section className="section container-x" aria-labelledby="github-title">
      <SectionHead id="github-title" title="Recently on GitHub.">
        Public repositories, newest push first, fetched from the GitHub API and cached.
      </SectionHead>
      {snap.ok ? (
        <div className="grid gap-8">
          <Reveal className="flex flex-wrap gap-2" aria-label="Primary language by repository count">
            {languageCounts(snap.repos).map((l) => (
              <span key={l.language} className="chip"><span className="lang-dot mr-2" aria-hidden="true" />{l.language}, {l.count} {l.count === 1 ? 'repo' : 'repos'}</span>
            ))}
          </Reveal>
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {snap.repos.filter((r) => r.name.toLowerCase() !== site.githubUser.toLowerCase()).slice(0, 6).map((r, i) => (
              <Reveal as="li" key={r.name} delay={(i % 3) * 0.06}>
                <a href={r.url} target="_blank" rel="noreferrer" className="panel repo transition-colors hover:border-accent">
                  <span className="repo-name">{r.name}</span>
                  {r.description && <span className="muted text-[0.95rem]">{r.description}</span>}
                  <span className="mono faint mt-auto flex flex-wrap gap-x-4 gap-y-1">
                    {r.language && <span>{r.language}</span>}
                    {r.fork && <span>Fork</span>}
                    {r.stars > 0 && <span>{r.stars} {r.stars === 1 ? 'star' : 'stars'}</span>}
                    <span>Pushed {fmt(r.pushedAt)}</span>
                  </span>
                </a>
              </Reveal>
            ))}
          </ul>
          <p className="mono faint">Snapshot {fmt(snap.fetchedAt)}.</p>
        </div>
      ) : (
        <Reveal className="panel grid gap-4 p-8 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center">
          <p className="muted">GitHub data is unavailable right now ({snap.reason}). The profile has every repository.</p>
          <a href={site.github} target="_blank" rel="noreferrer" className="btn btn-ghost"><GitHubIcon />Open GitHub profile</a>
        </Reveal>
      )}
    </section>
  );
}
