import type { Metadata } from 'next';
import type { CSSProperties } from 'react';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { projectBySlug, projects } from '@/data/projects';
import { site } from '@/data/site';
import { tvBoard } from '@/data/featured';
import { ProjectVisual } from '@/components/projects/ProjectVisual';
import { Walkthrough } from '@/components/projects/Walkthrough';
import { ExternalIcon, GitHubIcon } from '@/components/ui/Icons';
import { Reveal } from '@/components/ui/Reveal';

export function generateStaticParams() {
  return projects.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: PageProps<'/projects/[slug]'>): Promise<Metadata> {
  const project = projectBySlug((await params).slug);
  if (!project) return {};
  const url = `/projects/${project.slug}`;
  // Own share card details, so a shared case study does not point back at the homepage.
  return {
    title: project.title,
    description: project.summary,
    alternates: { canonical: url },
    openGraph: { type: 'article', title: `${project.title} | ${site.name}`, description: project.summary, url, siteName: site.name, images: ['/opengraph-image.png'] },
    twitter: { card: 'summary_large_image', title: `${project.title} | ${site.name}`, description: project.summary },
  };
}

export default async function CaseStudy({ params }: PageProps<'/projects/[slug]'>) {
  const project = projectBySlug((await params).slug);
  if (!project) notFound();
  const index = projects.indexOf(project);
  const next = projects[(index + 1) % projects.length];
  const v = project.visual;

  return (
    <article className="section container-x">
      <nav aria-label="Breadcrumb" className="mb-8">
        <ol className="flex flex-wrap gap-2 text-sm faint">
          <li><Link href="/#projects" className="inline-flex min-h-11 items-center hover:text-fg">Work</Link></li>
          <li aria-hidden="true" className="inline-flex min-h-11 items-center">/</li>
          <li aria-current="page" className="inline-flex min-h-11 items-center text-fg-muted">{project.title}</li>
        </ol>
      </nav>

      <Reveal className="grid gap-6">
        <div className="flex flex-wrap items-center gap-2">
          <span className="badge">{project.category}</span>
          <span className="mono faint">{project.year}</span>
        </div>
        <h1 className="page-title max-w-4xl">{project.title}</h1>
        <p className="max-w-3xl text-[var(--text-lede)] muted">{project.summary}</p>
        <div className="flex flex-wrap gap-3">
          <a href={project.repo} target="_blank" rel="noreferrer" className="btn btn-primary"><GitHubIcon />View source on GitHub</a>
          {project.demo && <a href={project.demo} target="_blank" rel="noreferrer" className="btn btn-ghost"><ExternalIcon />Open the live site</a>}
        </div>
      </Reveal>

      <Reveal delay={0.1} className="mt-12">
        <figure className="grid gap-3">
          <div
            className={`card-media panel !rounded-[var(--radius)] !border ${v.kind === 'image' ? 'case-shot' : 'case-figure'}`}
            style={v.kind === 'image' ? ({ '--ratio': `${v.width} / ${v.height}` } as CSSProperties) : undefined}
          >
            {v.kind === 'image' && v.motion ? (
              <Walkthrough still={<ProjectVisual project={project} sizes="(min-width: 1440px) 1280px, 92vw" />} src={v.motion} alt={`Recorded walkthrough of ${project.title}`} />
            ) : (
              <ProjectVisual project={project} sizes="(min-width: 1440px) 1280px, 92vw" />
            )}
          </div>
          <figcaption className="faint text-sm">{project.caption}</figcaption>
        </figure>
      </Reveal>

      {/* Every track can shrink below its content (minmax(0, 1fr) and min-w-0), so nothing wider, such as the TV
          board, can stretch the column past a phone screen. */}
      <div className="mt-16 grid grid-cols-[minmax(0,1fr)] gap-14 lg:grid-cols-[minmax(0,7fr)_minmax(0,4fr)]">
        <div className="grid min-w-0 grid-cols-[minmax(0,1fr)] content-start gap-14">
          <Reveal as="section" aria-labelledby="overview">
            <h2 id="overview" className="mb-4 text-[var(--text-h3)]">Overview</h2>
            <p className="muted">{project.summary}</p>
            {project.contribution && <p className="mt-4"><strong>Contribution.</strong> <span className="muted">{project.contribution}</span></p>}
          </Reveal>

          {project.points.length > 0 && (
            <Reveal as="section" aria-labelledby="implementation">
              <h2 id="implementation" className="mb-4 text-[var(--text-h3)]">What it does</h2>
              <ul className="grid gap-3">
                {project.points.map((pt) => (
                  <li key={pt} className="grid grid-cols-[18px_minmax(0,1fr)] gap-3">
                    <span className="mt-3 h-0.5 w-3 rounded bg-accent" aria-hidden="true" />
                    <span>{pt}</span>
                  </li>
                ))}
              </ul>
            </Reveal>
          )}

          {project.architecture && (
            <Reveal as="section" aria-labelledby="architecture">
              <h2 id="architecture" className="mb-6 text-[var(--text-h3)]">Architecture</h2>
              <ol className="arch">
                {project.architecture.map((a, i) => (
                  <li key={a.label} className="panel arch-node">
                    <span className="mono text-accent">0{i + 1}</span>
                    <strong className="font-display text-lg">{a.label}</strong>
                    <span className="muted text-[0.95rem]">{a.detail}</span>
                  </li>
                ))}
              </ol>
              <p className="faint mt-3 text-sm">As described in the repository README.</p>
            </Reveal>
          )}

          {project.slug === 'kuet-cse-automation-web-portal' && (
            <Reveal as="section" aria-labelledby="tv">
              <h2 id="tv" className="mb-4 text-[var(--text-h3)]">The department TV</h2>
              <p className="muted mb-6">
                The same database drives a TV display for the department&apos;s monitors. Here&apos;s what the department
                display shows when Room 205 is booked for a lab.
              </p>
              <figure className="grid min-w-0 gap-3">
                <div className="tv-board">
                  <h3><span>Rooms at 10:00</span><span>Tuesday</span></h3>
                  <ul>
                    {tvBoard.map((r) => <li key={r.room} data-state={r.state}><span>{r.room}</span><span>{r.label}</span></li>)}
                  </ul>
                </div>
                <div className="tv-stand" aria-hidden="true" />
                <figcaption className="faint text-sm">Concept view with sample data, not a screenshot.</figcaption>
              </figure>
            </Reveal>
          )}
        </div>

        <aside className="grid min-w-0 content-start gap-6">
          <Reveal className="panel grid gap-4 p-6">
            <h2 className="text-lg">Built with</h2>
            <ul className="flex flex-wrap gap-2">{project.stack.map((t) => <li key={t} className="chip">{t}</li>)}</ul>
          </Reveal>
        </aside>
      </div>

      <Reveal className="mt-20 border-t border-line pt-10">
        <p className="faint mb-2 text-sm">Next project</p>
        <Link href={`/projects/${next.slug}`} className="font-display text-[clamp(1.5rem,1.2rem+1.5vw,2.5rem)] leading-tight tracking-[-0.03em] transition-colors hover:text-accent">
          {next.title}
        </Link>
      </Reveal>
    </article>
  );
}
