'use client';

import Link from 'next/link';
import { useInView } from 'motion/react';
import { useRef, type CSSProperties } from 'react';
import { SectionLink } from '@/components/layout/SectionLink';
import { skills, type Skill, type SkillGroup } from '@/data/skills';

// The groups come in from both sides each time they are scrolled to, as if closing in on the middle, and part
// again as they are scrolled away; their tools follow one by one. The movement is CSS (.cluster[data-in] in
// globals.css), so each breakpoint picks its own sides; this file only says whether a group is on screen.
// Reduced motion makes the change instant; without JS, [data-reveal] keeps everything visible.

function Tool({ skill }: { skill: Skill }) {
  const body = <>{skill.name}<small>{skill.source}</small></>;
  const title = `Used in ${skill.source}`;
  if (skill.slug) return <Link href={`/projects/${skill.slug}`} className="skill" title={title}>{body}</Link>;
  if (skill.href?.startsWith('/#')) return <SectionLink id={skill.href.slice(2)} className="skill" title={title}>{body}</SectionLink>;
  return <span className="skill">{body}</span>;
}

function Group({ group, Heading }: { group: SkillGroup; Heading: 'h3' | 'h4' }) {
  const ref = useRef<HTMLLIElement>(null);
  // On screen once its top edge is above the bottom 12% of the window, whatever its height, so a row starts together.
  const inView = useInView(ref, { margin: '0px 0px -12% 0px' });
  return (
    <li ref={ref} className="panel cluster" data-reveal="" data-in={inView}>
      <Heading>{group.group}</Heading>
      <p className="muted text-[0.95rem]">{group.blurb}</p>
      <ul className="skill-list">
        {group.items.map((s, k) => (
          <li key={s.name} data-reveal="" style={{ '--k': k } as CSSProperties}>
            <Tool skill={s} />
          </li>
        ))}
      </ul>
    </li>
  );
}

/** The toolkit: one panel per group, each tool linked to the project or section that uses it. */
export function SkillGroups({ headingLevel = 4 }: { headingLevel?: 3 | 4 }) {
  const Heading = headingLevel === 3 ? 'h3' : 'h4';
  return (
    <ul className="skill-groups">
      {skills.map((group) => <Group key={group.group} group={group} Heading={Heading} />)}
    </ul>
  );
}
