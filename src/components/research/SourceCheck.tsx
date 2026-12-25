'use client';

import { useState } from 'react';
import { sourceSample as S } from '@/data/featured';
import { agreement } from '@/lib/sources';

// The research question as something to try, from the cinematic kit: two sources answer the same question, and the
// visitor can change one of them. Invented example, labelled as illustrative. No method or result is claimed.
export function SourceCheck() {
  const [changed, setChanged] = useState(false);
  const notice = changed ? S.changed : S.notice;
  const result = agreement([S.schedule, notice]);

  return (
    <div className="source-check">
      <h3>{S.question}</h3>
      <div className="source-row"><span>{S.schedule.source}</span><strong>{S.schedule.claim}</strong></div>
      <div className="source-row">
        <span>{notice.source}</span>
        <strong>
          {result.agree ? notice.claim : <><mark>{notice.claim}</mark><span className="sr-only"> (changed)</span></>}
        </strong>
      </div>
      <p className="source-answer" role="status">
        {result.agree
          ? `Both sources point to ${result.claim}.`
          : 'The sources disagree. Check which notice is current before giving a room number.'}
      </p>
      <button type="button" className="switch" onClick={() => setChanged((c) => !c)}>
        {changed ? 'Restore the notice' : 'Change the notice'}
      </button>
      <p className="note">Illustrative scenario with invented sources.</p>
    </div>
  );
}
