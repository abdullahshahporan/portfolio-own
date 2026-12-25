import { skills } from '@/data/skills';
import { SectionHead } from '@/components/ui/Reveal';
import { SkillClusters } from './SkillClusters';

export function Expertise() {
  return (
    <section className="after-hero section" aria-labelledby="expertise-title">
      <SectionHead id="expertise-title" title="What I build with.">
        Every tool links to the project that uses it. No levels, no percentages.
      </SectionHead>
      <SkillClusters skills={skills} />
    </section>
  );
}
