import type { Metadata } from 'next';
import { projects } from '@/data/projects';
import { ProjectFilter } from '@/components/projects/ProjectFilter';
import { Reveal } from '@/components/ui/Reveal';

export const metadata: Metadata = {
  title: 'Work',
  description: 'Projects by Abdullah Md. ShahPoran, documented from their GitHub repositories.',
  alternates: { canonical: '/projects' },
};

export default function ProjectsPage() {
  return (
    <div className="section container-x">
      <Reveal className="section-head">
        <span className="rule" aria-hidden="true" />
        <h1 className="page-title">Work.</h1>
        <p>
          Every project below is a public repository. Summaries come from each README; where a README is still the
          framework&apos;s default, the card is marked and the details wait for the owner.
        </p>
      </Reveal>
      <ProjectFilter projects={projects} />
    </div>
  );
}
