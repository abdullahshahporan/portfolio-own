import Link from 'next/link';
import { skills } from '@/data/skills';
import { Reveal, SectionHead } from '@/components/ui/Reveal';

// Quiet on purpose: each group fades in once, and hover or focus only lifts the border. Every linked tool goes to
// the project or page that uses it.
export function Expertise() {
  return (
    <section className="section container-x" aria-labelledby="expertise-title">
      <SectionHead id="expertise-title" title="What I build with.">
        Each tool links to the project or research that uses it. No levels, no percentages.
      </SectionHead>
      <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {skills.map((group, i) => (
          <Reveal as="li" key={group.group} delay={i * 0.06} className="panel cluster">
            <h3>{group.group}</h3>
            <p className="muted text-[0.95rem]">{group.blurb}</p>
            <ul className="skill-list">
              {group.items.map((s) => {
                const href = s.slug ? `/projects/${s.slug}` : s.href;
                return (
                  <li key={s.name}>
                    {href ? (
                      <Link href={href} className="skill" title={`Used in ${s.source}`}>{s.name}<small>{s.source}</small></Link>
                    ) : (
                      <span className="skill">{s.name}<small>{s.source}</small></span>
                    )}
                  </li>
                );
              })}
            </ul>
          </Reveal>
        ))}
      </ul>
    </section>
  );
}
