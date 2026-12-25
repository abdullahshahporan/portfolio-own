import Link from 'next/link';
import { research } from '@/data/research';
import { SourceCheck } from '@/components/research/SourceCheck';
import { Reveal, SectionHead } from '@/components/ui/Reveal';

export function ResearchTeaser() {
  return (
    <section className="section container-x" aria-labelledby="research-title">
      <div className="grid items-start gap-10 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-14">
        <div>
          <SectionHead id="research-title" title={research.lead}>{research.summary}</SectionHead>
          <Reveal className="grid gap-5">
            <div className="flex flex-wrap items-center gap-3">
              <span className="badge badge-live">{research.status}</span>
              <span className="muted">{research.focus}</span>
            </div>
            <Link href="/research" className="btn btn-ghost w-fit">Read about the research</Link>
          </Reveal>
        </div>
        <Reveal delay={0.1}><SourceCheck /></Reveal>
      </div>
    </section>
  );
}
