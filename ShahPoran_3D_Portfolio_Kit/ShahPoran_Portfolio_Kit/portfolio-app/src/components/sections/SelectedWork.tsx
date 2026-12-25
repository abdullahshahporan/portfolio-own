import Link from 'next/link';
import { projects } from '@/data/projects';
import { CardRise } from '@/components/projects/CardRise';
import { ProjectCard } from '@/components/projects/ProjectCard';
import { Reveal, SectionHead } from '@/components/ui/Reveal';

export function SelectedWork() {
  const featured = projects.filter((p) => p.featured);
  return (
    <section className="section container-x" aria-labelledby="work-title">
      <SectionHead id="work-title" title="Selected work.">
        Documented from each repository. Where a README says little, the card says so instead of guessing.
      </SectionHead>
      <ul className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {featured.map((p, i) => (
          <CardRise key={p.slug} index={i}>
            <ProjectCard project={p} />
          </CardRise>
        ))}
      </ul>
      <Reveal className="mt-10">
        <Link href="/projects" className="btn btn-ghost">See all {projects.length} projects</Link>
      </Reveal>
    </section>
  );
}
