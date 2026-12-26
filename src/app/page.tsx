import { About } from '@/components/sections/About';
import { Hero } from '@/components/sections/Hero';
import { Projects } from '@/components/sections/Projects';
import { Research } from '@/components/sections/Research';

// The whole portfolio on one page: the story, every project, the research with its explainer, and about.
// The footer closes it as the contact section.
export default function Home() {
  return (
    <>
      <Hero />
      <Projects />
      <Research />
      <About />
    </>
  );
}
