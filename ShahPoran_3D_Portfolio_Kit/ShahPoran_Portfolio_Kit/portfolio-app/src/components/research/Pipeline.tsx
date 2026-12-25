import { DocIcon, ShieldIcon } from '@/components/ui/Icons';

// Conceptual diagram of a RAG pipeline with a validation layer. It illustrates the research question;
// it is not a claimed implementation or result. Labels are real HTML; motion is CSS and stops under reduced motion.
export function Pipeline({ compact = false }: { compact?: boolean }) {
  return (
    <figure className="panel pipeline" aria-labelledby="pipeline-caption">
      <div className="pipeline-grid">
        <div className="doc-stack" aria-label="Retrieved documents">
          <p className="mono faint">Corpus</p>
          <div className="doc"><DocIcon />Document</div>
          <div className="doc" data-poisoned="true"><DocIcon />Planted text</div>
          <div className="doc"><DocIcon />Document</div>
          {!compact && <div className="doc"><DocIcon />Document</div>}
        </div>

        <div className="slabs">
          <span className="packet" aria-hidden="true" />
          <span className="packet packet-bad" aria-hidden="true" />
          <div className="slab"><strong>Retrieval</strong><span>top-k passages for the question</span></div>
          <div className="slab slab-guard">
            <strong className="flex items-center justify-center gap-2"><ShieldIcon width={18} height={18} />Validation</strong>
            <span>the defence under test</span>
          </div>
          <div className="slab"><strong>Generation</strong><span>the model answers from what passed</span></div>
        </div>

        <div className="grid gap-3">
          <div className="flow-line" aria-hidden="true" />
          <div className="llm">
            <strong className="font-display text-lg">Answer</strong>
            <span className="muted text-sm">grounded, or steered</span>
          </div>
        </div>
      </div>
      <figcaption id="pipeline-caption" className="faint text-sm">
        Conceptual diagram. Planted text that reaches generation can steer the answer; the research compares how well
        published defences stop it. This is not a claimed implementation.
      </figcaption>
    </figure>
  );
}
