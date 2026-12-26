import Image from 'next/image';
import { AboutScene } from '@/components/three/PageScenes';
import { Parallax } from '@/components/ui/Parallax';
import { Reveal } from '@/components/ui/Reveal';
import { SectionTitle } from '@/components/ui/SectionTitle';
import { TraceBeam } from '@/components/ui/TraceBeam';
import { VelocityMarquee } from '@/components/ui/VelocityMarquee';
import { research } from '@/data/research';
import { site } from '@/data/site';
import { skills } from '@/data/skills';
import { MilestoneList } from './Journey';
import { SkillGroups } from './SkillGroups';

// Every tool by name, in two rows for the running strip above the groups (the groups list them properly).
const tools = [...new Set(skills.flatMap((g) => g.items.map((s) => s.name)))];
const toolRows = [tools.slice(0, Math.ceil(tools.length / 2)), tools.slice(Math.ceil(tools.length / 2))];

const facts = [
  { label: 'Studying', value: `${site.department}, ${site.schoolShort}` },
  { label: 'Based in', value: site.location },
  { label: 'Research', value: `${research.focus}, ${research.status.toLowerCase()}` },
];

// Who builds all this: a short bio beside the portrait (which drifts against the scroll), the toolkit under a running
// strip of its tools, and the written timeline with a beam drawn down it as it is read.
export function About() {
  return (
    <section id="about" className="block container-x" aria-labelledby="about-title">
      <div className="about-grid">
        <div className="grid content-start gap-8">
          <div className="grid gap-5">
            <SectionTitle id="about-title" lead="Studying at KUET," accent="shipping on the side" />
            <Reveal from="left" delay={0.12}>
              <p className="about-bio">{site.bio}</p>
            </Reveal>
          </div>
          <dl className="facts">
            {facts.map((f, i) => (
              <Reveal key={f.label} from="left" delay={0.18 + i * 0.08} className="fact">
                <dt>{f.label}</dt>
                <dd>{f.value}</dd>
              </Reveal>
            ))}
          </dl>
        </div>
        <Parallax className="portrait-stage" shift={-34}>
          <AboutScene className="scene-about" />
          <Reveal from="right" delay={0.1} className="portrait">
            <Image src="/images/profile.webp" alt={`Portrait of ${site.name}`} width={948} height={960} sizes="(min-width: 900px) 30vw, 70vw" />
          </Reveal>
        </Parallax>
      </div>

      <div id="skills" className="about-part">
        <div className="part-head">
          <h3 className="sub-title">What I build with</h3>
          <p className="muted">Each tool links to the project or research that uses it.</p>
        </div>
        <VelocityMarquee rows={toolRows} speed={40} className="vm-tools" />
        <SkillGroups />
      </div>

      <div id="journey" className="about-part">
        <div className="part-head">
          <h3 className="sub-title">Education and participation</h3>
        </div>
        <TraceBeam>
          <MilestoneList className="log log-open" />
        </TraceBeam>
      </div>
    </section>
  );
}
