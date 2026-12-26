import { RagFilm } from '@/components/research/RagFilm';
import { SourceCheck } from '@/components/research/SourceCheck';
import { Magnetic } from '@/components/ui/Magnetic';
import { Reveal } from '@/components/ui/Reveal';
import { SectionTitle } from '@/components/ui/SectionTitle';
import { research } from '@/data/research';
import { site } from '@/data/site';

// The thesis topic: the explainer film first, then a source to change by hand, the question and the plan.
export function Research() {
  return (
    <section id="research" className="block container-x" aria-labelledby="research-title">
      <div className="head-row research-head">
        <div className="grid gap-4">
          <p className="research-status"><span className="badge badge-live">{research.status}</span>{research.focus}</p>
          <SectionTitle id="research-title" lead="When sources" accent="disagree" />
        </div>
        <p className="head-note">{research.summary}</p>
      </div>

      <Reveal><RagFilm /></Reveal>

      <div className="research-grid">
        <Reveal id="source-check" from="left" className="panel research-try">
          <SourceCheck />
        </Reveal>
        <div className="grid content-start gap-9">
          <Reveal from="right" className="grid gap-3">
            <h3 className="sub-title">The question</h3>
            <p className="research-question">{research.question}</p>
          </Reveal>
          <Reveal from="right" delay={0.08} className="grid gap-3">
            <h3 className="sub-title">Methods under study</h3>
            <p className="muted">Published attacks and defences, all named for this work.</p>
            <ul className="flex flex-wrap gap-2">{research.methods.map((m) => <li key={m} className="chip">{m}</li>)}</ul>
          </Reveal>
          <Reveal from="right" delay={0.16} className="flex flex-wrap items-center gap-x-6 gap-y-3">
            <Magnetic>
              <a href={`mailto:${site.email}?subject=${encodeURIComponent('Research collaboration')}`} className="btn btn-ghost">
                Email about research
              </a>
            </Magnetic>
            <span className="muted text-[0.95rem]">Supervisors and RAG security researchers are welcome.</span>
          </Reveal>
        </div>
      </div>

      <div className="research-plan">
        <h3 className="sub-title">Planned approach</h3>
        <ol className="steps">
          {research.approach.map((a, i) => (
            <Reveal as="li" key={a.step} delay={i * 0.08} className="panel step">
              <span className="step-n" aria-hidden="true">{String(i + 1).padStart(2, '0')}</span>
              <strong>{a.step}</strong>
              <span className="muted">{a.detail}</span>
            </Reveal>
          ))}
        </ol>
      </div>
    </section>
  );
}
