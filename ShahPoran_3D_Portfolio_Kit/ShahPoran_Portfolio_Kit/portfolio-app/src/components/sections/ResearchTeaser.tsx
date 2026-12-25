import Link from 'next/link';
import { research } from '@/data/research';
import { Pipeline } from '@/components/research/Pipeline';
import { Reveal, SectionHead } from '@/components/ui/Reveal';

export function ResearchTeaser() {
  return (
    <section className="section container-x" aria-labelledby="research-title">
      <div className="grid items-center gap-12 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
        <div>
          <SectionHead id="research-title" title={research.title}>{research.context}</SectionHead>
          <Reveal className="grid gap-5">
            <div className="flex flex-wrap items-center gap-3">
              <span className="badge badge-live">{research.status}</span>
              <span className="muted">{research.focus}</span>
            </div>
            <ul className="flex flex-wrap gap-2" aria-label="Methods under study">
              {research.methods.map((m) => <li key={m} className="chip">{m}</li>)}
            </ul>
            <Link href="/research" className="btn btn-ghost w-fit">Read about the research</Link>
          </Reveal>
        </div>
        <Reveal delay={0.1}><Pipeline compact /></Reveal>
      </div>
    </section>
  );
}
