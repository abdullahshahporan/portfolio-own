import Link from 'next/link';
import type { CSSProperties } from 'react';
import { site } from '@/data/site';
import { ShieldIcon } from '@/components/ui/Icons';

// Server-rendered and animated with CSS, so the headline paints before any JavaScript runs.
export function Hero() {
  return (
    <section className="hero-block" aria-labelledby="hero-title">
      <div className="hero-inner">
        <h1 id="hero-title" className="hero-title">
          {site.headline.map((line, i) => (
            <span key={line} className="line">
              <span className="hero-rise" style={{ '--i': i } as CSSProperties}>{line}</span>{' '}
            </span>
          ))}
        </h1>
        <span className="rule hero-rule hero-fade" style={{ '--i': 2 } as CSSProperties} aria-hidden="true" />
        <div className="hero-id hero-fade" style={{ '--i': 3 } as CSSProperties}>
          <p>
            <strong className="block font-display text-[1.35rem] font-semibold text-fg">{site.name}</strong>
            <span className="muted">{site.department}, {site.school} ({site.schoolShort})</span>
          </p>
        </div>
        <p className="hero-lede hero-fade" style={{ '--i': 4 } as CSSProperties}>{site.lede}</p>
        <div className="hero-actions hero-fade" style={{ '--i': 5 } as CSSProperties}>
          <Link href="/projects" className="btn btn-primary">Explore my work</Link>
          <Link href="/research" className="btn btn-ghost"><ShieldIcon />Research</Link>
        </div>
      </div>
    </section>
  );
}
