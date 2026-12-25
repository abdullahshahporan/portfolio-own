'use client';

import Link from 'next/link';
import { useCallback, useEffect, useId, useRef, useState, type CSSProperties } from 'react';
import { projectBySlug } from '@/data/projects';
import { sppTrace as T } from '@/data/featured';
import { TRACE_EVENT } from '@/lib/events';
import { useMotionPref } from '@/components/layout/MotionPreference';
import { PlayIcon } from '@/components/ui/Icons';
import { TabList, TabPanel } from '@/components/ui/Tabs';

// The S++ compiler, traced through the README's example: the `jog` operator in the source, the addition node it
// becomes, and what the program prints. Every state is precomputed; nothing is compiled or run in the browser.

type Step = 'source' | 'tree' | 'output';
const STEPS = [
  { id: 'source', label: 'Source' },
  { id: 'tree', label: 'Tree' },
  { id: 'output', label: 'Output' },
] as const;
const SAY: Record<Step, string> = {
  source: 'Step 1 of 3: the jog operator in the source.',
  tree: 'Step 2 of 3: jog becomes an addition node with inputs a and b.',
  output: 'Step 3 of 3: the program prints Sum = and then 30.',
};
const STEP_MS = 1600;

const example = projectBySlug('s-plus-plus-compiler')?.visual;
const CODE = example?.kind === 'code' ? example.code : '';
const KEYWORDS = /\b(purno|shuru|shesh|ferot|jog|dekhao)\b/g;

function Source({ hot }: { hot: boolean }) {
  return (
    <pre className="spp-code" aria-label="S++ source of the README example">
      <code>
        {CODE.split('\n').map((line, i) => (
          <span key={i} className="block">
            {line.split(KEYWORDS).map((part, j) =>
              j % 2 === 1 ? (
                <span key={j} className={part === 'jog' ? 'kw op' : 'kw'} data-hot={part === 'jog' && hot ? 'true' : undefined}>{part}</span>
              ) : part,
            )}
            {line === '' ? ' ' : null}
          </span>
        ))}
      </code>
    </pre>
  );
}

function Tree({ hot }: { hot: boolean }) {
  const [a, b] = T.inputs;
  return (
    <figure className="spp-tree" data-hot={hot}>
      <svg viewBox="0 0 320 226" aria-hidden="true" focusable="false">
        <path className="edge" d="M160 44V90" />
        <path className="edge edge-in" d="M140 126L84 170" />
        <path className="edge edge-in" d="M180 126L236 170" />
        <g className="node"><rect x="104" y="14" width="112" height="30" rx="8" /><text x="160" y="34">N_RETURN</text></g>
        <g className="node node-op">
          <rect x="94" y="90" width="132" height="36" rx="8" />
          <text x="160" y="106">N_BINOP</text>
          <text className="sub" x="160" y="120">jog (+)</text>
        </g>
        <text className="result" x="236" y="113" textAnchor="start">= {T.result}</text>
        <g className="node node-in">
          <rect x="26" y="170" width="116" height="40" rx="8" />
          <text x="84" y="187">N_VAR {a.name}</text>
          <text className="val" x="84" y="202">{a.from} = {a.value}</text>
        </g>
        <g className="node node-in">
          <rect x="178" y="170" width="116" height="40" rx="8" />
          <text x="236" y="187">N_VAR {b.name}</text>
          <text className="val" x="236" y="202">{b.from} = {b.value}</text>
        </g>
      </svg>
      <figcaption className="muted text-sm">
        <code className="mono">ferot a jog b;</code> becomes N_RETURN over N_BINOP (jog, meaning +), with inputs N_VAR a and
        N_VAR b. Called as {T.call} with x = {a.value} and y = {b.value}, it returns {T.result}.
      </figcaption>
    </figure>
  );
}

function Output({ play }: { play: boolean }) {
  return (
    <div className="spp-out" data-play={play}>
      <pre className="spp-code" aria-label="Program output">
        <code>
          {T.output.map((line, i) => (
            <span key={line} className="block out-line" style={{ '--i': i } as CSSProperties}>{line}</span>
          ))}
        </code>
      </pre>
      <p className="faint text-sm">
        From the interpreter&apos;s source: <code className="mono">dekhao</code> prints a string with %s and a number with %d,
        one per line.
      </p>
    </div>
  );
}

export function CompilerFeature() {
  const base = useId();
  const { reduced } = useMotionPref();
  const root = useRef<HTMLElement>(null);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const [tab, setTab] = useState<Step>('source');
  const [tracing, setTracing] = useState(false);
  const [said, setSaid] = useState('');

  const stop = useCallback(() => {
    timers.current.forEach(clearTimeout);
    timers.current = [];
    setTracing(false);
  }, []);

  const trace = useCallback(() => {
    timers.current.forEach(clearTimeout);
    setTracing(true);
    timers.current = STEPS.map((s, i) => setTimeout(() => { setTab(s.id); setSaid(SAY[s.id]); }, i * STEP_MS));
    timers.current.push(setTimeout(() => setTracing(false), STEPS.length * STEP_MS));
  }, []);

  // Byte's "Show compiler trace": a window event on this page, a session flag when it came from another page.
  useEffect(() => {
    const run = () => {
      root.current?.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'center' });
      trace();
    };
    window.addEventListener(TRACE_EVENT, run);
    let pending: ReturnType<typeof setTimeout> | undefined;
    if (sessionStorage.getItem(TRACE_EVENT)) {
      sessionStorage.removeItem(TRACE_EVENT);
      pending = setTimeout(run, 400);
    }
    return () => { window.removeEventListener(TRACE_EVENT, run); clearTimeout(pending); };
  }, [reduced, trace]);
  useEffect(() => stop, [stop]);

  return (
    <article ref={root} id="compiler" className="panel feature" aria-labelledby={`${base}-title`} data-tracing={tracing}>
      <div className="feature-head">
        <h3 id={`${base}-title`} className="feature-title">S++ compiler</h3>
        <p className="muted">Bangla keywords in. An AST, three-address code and C out.</p>
      </div>
      <TabList label="Compiler stage" base={base} tabs={STEPS} value={tab} onChange={(id) => { stop(); setTab(id); }} />
      <div className="feature-stage">
        <TabPanel base={base} id="source" value={tab} className="feature-view"><Source hot={tracing && tab === 'source'} /></TabPanel>
        <TabPanel base={base} id="tree" value={tab} className="feature-view"><Tree hot={tracing && tab === 'tree'} /></TabPanel>
        <TabPanel base={base} id="output" value={tab} className="feature-view"><Output play={tracing && tab === 'output'} /></TabPanel>
      </div>
      <div className="feature-actions">
        <button type="button" className="btn btn-ghost" onClick={trace} aria-describedby={`${base}-note`}>
          <PlayIcon />Trace example
        </button>
        <Link href="/projects/s-plus-plus-compiler" className="text-link">View compiler</Link>
      </div>
      <p id={`${base}-note`} className="faint text-sm">Precomputed from the README example. Nothing runs in your browser.</p>
      <p role="status" className="sr-only">{tracing ? said : ''}</p>
    </article>
  );
}
