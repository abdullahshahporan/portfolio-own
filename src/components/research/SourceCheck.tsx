'use client';

import { useId, useState } from 'react';
import { sourceSample as S } from '@/data/featured';
import { agreement, type Passage } from '@/lib/sources';

// The research question as something to try: the same question with agreeing or conflicting passages.
// Invented example, labelled as illustrative. It shows the problem, not the method under study or any result.

type Mode = 'consistent' | 'conflicting';
const MODES: { id: Mode; label: string }[] = [
  { id: 'consistent', label: 'Consistent sources' },
  { id: 'conflicting', label: 'Conflicting sources' },
];

function Text({ passage, disputed }: { passage: Passage; disputed: boolean }) {
  const at = passage.text.indexOf(passage.claim);
  if (!disputed || at < 0) return <>{passage.text}</>;
  return (
    <>
      {passage.text.slice(0, at)}
      <mark className="disputed">{passage.claim}</mark>
      <span className="sr-only"> (disputed)</span>
      {passage.text.slice(at + passage.claim.length)}
    </>
  );
}

export function SourceCheck() {
  const base = useId();
  const [mode, setMode] = useState<Mode>('consistent');
  const passages = S[mode];
  const result = agreement(passages);
  const first = passages[0]?.claim;
  const tone = result.agree ? 'ok' : 'warn';

  return (
    <figure className="panel src-check" aria-labelledby={`${base}-cap`}>
      <div className="src-top">
        <fieldset>
          <legend className="sr-only">Retrieved sources</legend>
          <div className="seg">
            {MODES.map((m) => (
              <label key={m.id} className="seg-btn">
                <input type="radio" className="sr-only" name={`${base}-mode`} value={m.id} checked={mode === m.id} onChange={() => setMode(m.id)} />
                <span>{m.label}</span>
              </label>
            ))}
          </div>
        </fieldset>
        <span className="badge">Illustrative example</span>
      </div>

      <ol className="src-flow">
        <li className="src-stage">
          <span className="src-n mono">01</span>
          <div><strong>Question</strong><p>{S.question}</p></div>
        </li>
        <li className="src-stage">
          <span className="src-n mono">02</span>
          <div>
            <strong>Retrieved passages</strong>
            <ul className="src-docs">
              {passages.map((p) => (
                <li key={p.source} data-disputed={!result.agree && p.claim !== first}>
                  <span className="faint">{p.source}</span>
                  <span><Text passage={p} disputed={!result.agree && p.claim !== first} /></span>
                </li>
              ))}
            </ul>
          </div>
        </li>
        <li className="src-stage" data-tone={tone} data-active="true">
          <span className="src-n mono">03</span>
          <div><strong>Check</strong><p>{result.agree ? 'Both passages name the same room.' : 'The passages name different rooms.'}</p></div>
        </li>
        <li className="src-stage" data-tone={tone}>
          <span className="src-n mono">04</span>
          <div><strong>Answer</strong><p className="src-answer">{result.agree ? `${result.claim}.` : 'Check the source before answering.'}</p></div>
        </li>
      </ol>

      <p role="status" className="src-explain">
        {result.agree
          ? 'Both passages agree, so the answer can cite them.'
          : 'One passage disagrees. A trustworthy answer points back to the sources instead of picking a room. The research tests how well published defences handle planted passages like this one.'}
      </p>
      <figcaption id={`${base}-cap`} className="faint text-sm">
        Illustrative example with invented passages. It shows the question, not a measured result.
      </figcaption>
    </figure>
  );
}
