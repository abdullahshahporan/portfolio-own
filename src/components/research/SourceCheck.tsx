'use client';

import { useRef, useState } from 'react';
import { useReplayInView } from '@/components/ui/useReplayInView';
import { sourceSample as S } from '@/data/featured';
import { agreement } from '@/lib/sources';

// The research question as something to try, from the cinematic kit: two sources answer the same question, and the
// visitor can change one of them. Invented example, labelled as illustrative. No method or result is claimed.
// Each time it is scrolled to, a ring goes out from its button; a changed line is marked like a highlighter pen
// sweeping under it, and the answer turns warm when the sources disagree.
export function SourceCheck() {
  const box = useRef<HTMLDivElement>(null);
  const inView = useReplayInView(box, 0.6);
  const [changed, setChanged] = useState(false);
  const notice = changed ? S.changed : S.notice;
  const result = agreement([S.schedule, notice]);

  return (
    <div ref={box} className="source-check" data-in={inView}>
      <h3>{S.question}</h3>
      <div className="source-row"><span>{S.schedule.source}</span><strong>{S.schedule.claim}</strong></div>
      <div className="source-row">
        <span>{notice.source}</span>
        <strong>
          {result.agree ? notice.claim : <><mark>{notice.claim}</mark><span className="sr-only"> (changed)</span></>}
        </strong>
      </div>
      {/* The live region stays; only the line inside it is new, so it comes in and is still announced. */}
      <p className="source-answer" role="status" data-agree={result.agree}>
        <span key={String(result.agree)}>
          {result.agree
            ? `Both sources point to ${result.claim}.`
            : 'The sources disagree. Check which notice is current before giving a room number.'}
        </span>
      </p>
      <button type="button" className="switch" onClick={() => setChanged((c) => !c)}>
        {changed ? 'Restore the notice' : 'Change the notice'}
      </button>
      <p className="note">Illustrative scenario with invented sources.</p>
    </div>
  );
}
