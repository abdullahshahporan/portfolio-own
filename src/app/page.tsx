import { About } from '@/components/sections/About';
import { Hero } from '@/components/sections/Hero';
import { Projects } from '@/components/sections/Projects';
import { Research } from '@/components/sections/Research';
import { VelocityMarquee } from '@/components/ui/VelocityMarquee';
import { projects } from '@/data/projects';

// The band between the story and the work: the projects by name, and under them what they are built with. Both are
// listed properly in the cards just below, so the band is decoration.
const names = [...new Set(projects.map((p) => p.title.split(',')[0]))];
const stack = [...new Set(projects.flatMap((p) => p.stack))].slice(0, 14);

// The whole portfolio on one page: the story, a band of project names, every project, the research with its
// explainer, and about.
// The footer closes it as the contact section.
export default function Home() {
  return (
    <>
      <Hero />
      <VelocityMarquee rows={[names, stack]} speed={56} className="vm-band" />
      <Projects />
      <Research />
      <About />
    </>
  );
}
