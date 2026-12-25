import type { Metadata } from 'next';
import Link from 'next/link';
import { research } from '@/data/research';
import { site } from '@/data/site';
import { SourceCheck } from '@/components/research/SourceCheck';
import { ResearchScene } from '@/components/three/PageScenes';
import { Reveal, SectionHead } from '@/components/ui/Reveal';

export const metadata: Metadata = {
  title: 'Research',
  description: 'Ongoing research into the security of retrieval-augmented generation.',
  alternates: { canonical: '/research' },
};

export default function ResearchPage() {
  return (
    <>
      <div className="section container-x">
        <div className="grid items-center gap-8 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)]">
          <div>
            <Reveal className="section-head">
              <span className="rule" aria-hidden="true" />
              <h1 className="page-title">{research.lead}</h1>
              <p>{research.summary}</p>
            </Reveal>
            <Reveal className="flex flex-wrap items-center gap-3">
              <span className="badge badge-live">{research.status}</span>
              <span className="muted">{research.focus}</span>
            </Reveal>
          </div>
          <ResearchScene className="scene-research" />
        </div>
      </div>

      <section id="source-check" className="section container-x pt-0" aria-labelledby="what-goes-wrong">
        <div className="grid items-start gap-10 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-14">
          <SectionHead id="what-goes-wrong" title="What can go wrong.">{research.context}</SectionHead>
          <Reveal delay={0.1}><SourceCheck /></Reveal>
        </div>
      </section>

      <section className="section container-x pt-0" aria-labelledby="question">
        <div className="grid gap-12 lg:grid-cols-[minmax(0,6fr)_minmax(0,5fr)]">
          <div className="grid content-start gap-12">
            <div>
              <SectionHead id="question" title="The question." />
              <Reveal><p className="text-[var(--text-lede)]">{research.question}</p></Reveal>
            </div>
            <div>
              <SectionHead title="Planned approach.">
                Drawn from the project plan and marked pending until the exact methodology is confirmed.
              </SectionHead>
              <ol className="grid gap-4">
                {research.approach.map((a, i) => (
                  <Reveal as="li" key={a.step} delay={i * 0.06} className="panel grid grid-cols-[auto_minmax(0,1fr)] items-start gap-4 p-5">
                    <span className="mono text-accent">0{i + 1}</span>
                    <span><strong className="font-display text-lg">{a.step}</strong><span className="muted block">{a.detail}</span></span>
                  </Reveal>
                ))}
              </ol>
            </div>
          </div>
          <aside className="grid content-start gap-6">
            <Reveal className="panel grid gap-4 p-6">
              <h2 className="text-xl">Methods under study</h2>
              <p className="muted text-[0.95rem]">Published attack and defence methods named for this work. Full citations are added once confirmed.</p>
              <ul className="flex flex-wrap gap-2">{research.methods.map((m) => <li key={m} className="chip">{m}</li>)}</ul>
            </Reveal>
            <Reveal className="panel grid gap-3 p-6">
              <h2 className="text-xl">Not published yet</h2>
              <p className="muted text-[0.95rem]">These appear only when they exist and can be verified:</p>
              <ul className="flex flex-wrap gap-2">{research.pending.map((m) => <li key={m} className="badge badge-pending">{m}</li>)}</ul>
            </Reveal>
            <Reveal className="panel grid gap-3 p-6">
              <h2 className="text-xl">Collaborate</h2>
              <p className="muted text-[0.95rem]">Supervisors and researchers working on RAG security are welcome to get in touch.</p>
              <div className="flex flex-wrap gap-3">
                <a href={`mailto:${site.email}?subject=${encodeURIComponent('Research collaboration')}`} className="btn btn-primary">Email about research</a>
                <Link href="/contact" className="btn btn-ghost">Contact page</Link>
              </div>
            </Reveal>
          </aside>
        </div>
      </section>
    </>
  );
}
