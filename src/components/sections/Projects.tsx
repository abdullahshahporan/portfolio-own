import { projects } from '@/data/projects';
import { ProjectFilter } from '@/components/projects/ProjectFilter';
import { Parallax } from '@/components/ui/Parallax';
import { SectionTitle } from '@/components/ui/SectionTitle';

// Every project, right under the two featured ones. Each card opens its case study. The heading drifts against the
// scroll as the section comes in.
export function Projects() {
  return (
    <section id="projects" className="block container-x" aria-labelledby="projects-title">
      <Parallax className="head-row" shift={36}>
        <SectionTitle id="projects-title" lead="All" accent="projects" />
        <p className="head-note">Each one is a public repository, summarised from its README.</p>
      </Parallax>
      <ProjectFilter projects={projects} cardHeading={3} />
    </section>
  );
}
