import { projects } from '@/data/projects';
import { ProjectFilter } from '@/components/projects/ProjectFilter';

// Every project, right under the two featured ones. Each card opens its case study.
export function Projects() {
  return (
    <section id="projects" className="block container-x" aria-labelledby="projects-title">
      <div className="head-row">
        <h2 id="projects-title" className="section-title">All <em>projects</em></h2>
        <p className="head-note">Each one is a public repository, summarised from its README.</p>
      </div>
      <ProjectFilter projects={projects} cardHeading={3} />
    </section>
  );
}
