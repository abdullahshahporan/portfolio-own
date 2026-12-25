import Link from 'next/link';
import { projects } from '@/data/projects';
import { CompilerFeature } from '@/components/projects/CompilerFeature';
import { KuetFeature } from '@/components/projects/KuetFeature';
import { Reveal, SectionHead } from '@/components/ui/Reveal';

// Two stories on the homepage, in a 7:5 split; every project, these included, stays on /projects.
export function SelectedWork() {
  return (
    <section id="selected-work" className="section work-section container-x" aria-labelledby="work-title">
      <div className="work-head">
        <SectionHead id="work-title" title="Selected work.">A department platform and a compiler with Bangla keywords.</SectionHead>
        <Link href="/projects" className="text-link">All {projects.length} projects</Link>
      </div>
      <div className="feature-grid">
        <Reveal><KuetFeature /></Reveal>
        <Reveal delay={0.08}><CompilerFeature /></Reveal>
      </div>
    </section>
  );
}
