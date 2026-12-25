import Image from 'next/image';
import { AboutScene } from '@/components/three/PageScenes';
import { Reveal } from '@/components/ui/Reveal';
import { research } from '@/data/research';
import { site } from '@/data/site';
import { MilestoneList } from './Journey';
import { SkillGroups } from './SkillGroups';

const facts = [
  { label: 'Studying', value: `${site.department}, ${site.schoolShort}` },
  { label: 'Based in', value: site.location },
  { label: 'Research', value: `${research.focus}, ${research.status.toLowerCase()}` },
];

// Who builds all this: a short bio beside the portrait, the toolkit, and the written timeline the story links to.
export function About() {
  return (
    <section id="about" className="block container-x" aria-labelledby="about-title">
      <div className="about-grid">
        <div className="grid content-start gap-8">
          <Reveal className="grid gap-5">
            <h2 id="about-title" className="section-title">Studying at KUET, <em>shipping on the side</em></h2>
            <p className="about-bio">{site.bio}</p>
          </Reveal>
          <dl className="facts">
            {facts.map((f, i) => (
              <Reveal key={f.label} delay={0.06 + i * 0.06} className="fact">
                <dt>{f.label}</dt>
                <dd>{f.value}</dd>
              </Reveal>
            ))}
          </dl>
        </div>
        <div className="portrait-stage">
          <AboutScene className="scene-about" />
          <Reveal delay={0.1} className="portrait">
            <Image src="/images/profile.webp" alt={`Portrait of ${site.name}`} width={948} height={960} sizes="(min-width: 900px) 30vw, 70vw" />
          </Reveal>
        </div>
      </div>

      <div id="skills" className="about-part">
        <div className="part-head">
          <h3 className="sub-title">What I build with</h3>
          <p className="muted">Each tool links to the project or research that uses it.</p>
        </div>
        <SkillGroups />
      </div>

      <div id="journey" className="about-part">
        <div className="part-head">
          <h3 className="sub-title">Education and participation</h3>
        </div>
        <MilestoneList className="log log-open" />
      </div>
    </section>
  );
}
