import Image from 'next/image';
import type { Project } from '@/data/projects';
import { DemoScreen } from './DemoScreen';

const KEYWORDS = /\b(purno|shuru|shesh|ferot|jog|dekhao)\b/g;

function highlight(code: string) {
  return code.split('\n').map((line, i) => (
    <span key={i} className="block">
      {line.split(KEYWORDS).map((part, j) => (j % 2 === 1 ? <span key={j} className="kw">{part}</span> : part))}
      {line === '' ? ' ' : null}
    </span>
  ));
}

// The visual at the top of a project card or case study. Only real screenshots are shown as images;
// everything else is a labelled plate built from the README, an animated concept screen, or an explicit placeholder.
export function ProjectVisual({ project, sizes }: { project: Project; sizes: string }) {
  const v = project.visual;
  if (v.kind === 'image') {
    return <Image src={v.src} alt={v.alt} fill sizes={sizes} className="object-cover object-top" />;
  }
  if (v.kind === 'code') {
    return (
      <div className="plate" role="img" aria-label={`${v.label}: S++ source code`}>
        <code className="plate-code">{highlight(v.code)}</code>
        <span className="plate-label badge">{v.label}</span>
      </div>
    );
  }
  if (v.kind === 'mockup') {
    return (
      <div className="absolute inset-0">
        <DemoScreen screen={v.screen} />
        <span className="plate-label badge badge-pending">{v.label}</span>
      </div>
    );
  }
  if (v.kind === 'spec') {
    return (
      <div className="plate">
        {v.rows.map(([k, val]) => (
          <div key={k} className="plate-row"><span>{k}</span><span>{val}</span></div>
        ))}
        <span className="plate-label badge">{v.label}</span>
      </div>
    );
  }
  return (
    <div className="plate plate-placeholder">
      <span className="font-display text-xl font-semibold text-fg">{project.title}</span>
      <span className="mono faint">{project.stack.join(' / ')}</span>
      <span className="badge badge-pending">{v.label}</span>
    </div>
  );
}
