import { Reveal } from '@/components/ui/Reveal';
import { milestones, type Milestone } from '@/data/journey';

function Row({ item }: { item: Milestone }) {
  const detail = [item.place, item.detail].filter(Boolean).join(', ');
  return (
    <>
      <small>{item.period ?? item.status}</small>
      {item.href
        ? <a href={item.href} rel="noreferrer" target="_blank">{item.title}</a>
        : <strong>{item.title}</strong>}
      {detail && <p>{detail}</p>}
    </>
  );
}

/** The written timeline: education, the campus role and hackathon work, as plain rows that rise in one by one. */
export function MilestoneList({ className = 'log' }: { className?: string }) {
  return (
    <ul className={className}>
      {milestones.map((item, i) => (
        <Reveal as="li" key={`${item.title}-${item.period ?? item.status}`} delay={Math.min(i, 6) * 0.05}>
          <Row item={item} />
        </Reveal>
      ))}
    </ul>
  );
}
