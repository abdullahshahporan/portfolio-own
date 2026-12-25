import Link from 'next/link';
import type { CSSProperties } from 'react';
import { site } from '@/data/site';
import { ShieldIcon } from '@/components/ui/Icons';

const delay = (i: number) => ({ '--i': i }) as CSSProperties;

/** Splits a headline line so only the emphasised phrase takes the accent colour. */
function Emphasis({ line }: { line: string }) {
  const at = line.indexOf(site.emphasis);
  if (at < 0) return <>{line}</>;
  return (
    <>
      {line.slice(0, at)}
      <span className="hero-em">{site.emphasis}</span>
      {line.slice(at + site.emphasis.length)}
    </>
  );
}

// Server-rendered and animated with CSS, so the headline paints before any JavaScript runs. The text stays still
// while the visitor reads; only the core beside it responds to scrolling. Phones show the name here because the
// header has room only for the monogram.
export function Hero() {
  return (
    <section className="hero-block" aria-labelledby="hero-title">
      <div className="hero-inner">
        <p className="hero-name hero-fade sm:hidden" style={delay(0)}>{site.name}</p>
        <h1 id="hero-title" className="hero-title">
          {site.headline.map((line, i) => (
            <span key={line} className="line">
              <span className="hero-rise" style={delay(i)}><Emphasis line={line} /></span>{' '}
            </span>
          ))}
        </h1>
        <p className="hero-lede hero-fade" style={delay(2)}>{site.lede}</p>
        <div className="hero-actions hero-fade" style={delay(3)}>
          <a href="#selected-work" className="btn btn-primary">Explore work</a>
          <Link href="/research" className="btn btn-ghost"><ShieldIcon />Research</Link>
        </div>
      </div>
    </section>
  );
}
