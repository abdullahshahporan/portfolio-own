'use client';

import { Fragment, useRef, type CSSProperties } from 'react';
import { useReplayInView } from './useReplayInView';

type Props = { id: string; lead: string; accent: string; className?: string };

const words = (text: string, offset: number) =>
  text.split(' ').map((word, i) => (
    <Fragment key={i}>
      {i > 0 && ' '}
      <span className="tw"><span style={{ '--i': offset + i } as CSSProperties}>{word}</span></span>
    </Fragment>
  ));

// A section heading whose words rise one by one out of their own masks, left to right, every time it is scrolled
// to (the story's chapter titles rise the same way); the warm italic words follow the plain ones. It resets unseen
// once off screen. In a header row, the row's rule draws itself in under it (globals.css). Without scripting or
// under reduced motion the words simply stand (layout.tsx, globals.css). Screen readers get the plain heading.
export function SectionTitle({ id, lead, accent, className = '' }: Props) {
  const ref = useRef<HTMLHeadingElement>(null);
  const shown = useReplayInView(ref, 0.5);
  const leadCount = lead.split(' ').length;
  return (
    <h2 ref={ref} id={id} className={`section-title title-rise ${className}`.trim()} data-in={shown}>
      {words(lead, 0)} <em>{words(accent, leadCount)}</em>
    </h2>
  );
}
