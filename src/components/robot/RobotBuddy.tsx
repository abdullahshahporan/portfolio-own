'use client';

import dynamic from 'next/dynamic';
import { usePathname, useRouter } from 'next/navigation';
import { useCallback, useEffect, useId, useRef, useState, useSyncExternalStore, type MouseEvent } from 'react';
import { useMotionPref } from '@/components/layout/MotionPreference';
import { CanvasBoundary, useIdleEnv, type SceneEnv } from '@/components/three/gate';
import type { RobotMood } from '@/components/three/RobotCanvas';
import { CloseIcon } from '@/components/ui/Icons';
import { TRACE_EVENT } from '@/lib/events';
import { RAG_LINE, SHORTCUT_LABEL, shortcutsFor, type ShortcutId } from './guide';
import { DANCE, GENERAL, nextJoke, pageLine } from './jokes';
import { setRobotShown, useRobotShown } from './robotStore';

// Byte, the site guide. It waits for the visitor's first scroll (or appears at once on a page too short to
// scroll), then rests as a 56 px button. Opening it shows the character, a line for the page and two shortcuts;
// jokes are a secondary action. It steps aside while a form is on screen, and the mobile menu sits above it.
// The 3D character loads only when the panel is opened; until then, and without WebGL, an SVG stands in.

const RobotCanvas = dynamic(() => import('@/components/three/RobotCanvas'), { ssr: false });

const WAKE_AT = 80;
let woke = false;
const subscribeWake = (cb: () => void) => {
  const onScroll = () => {
    if (!woke && window.scrollY > WAKE_AT) { woke = true; cb(); }
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', cb);
  return () => { window.removeEventListener('scroll', onScroll); window.removeEventListener('resize', cb); };
};
const awakeNow = () =>
  woke || window.scrollY > WAKE_AT || document.documentElement.scrollHeight <= window.innerHeight + WAKE_AT;

export function RobotBuddy() {
  const pathname = usePathname();
  const env = useIdleEnv(1200);
  // Keyed by page, so the panel closes on navigation and the form check starts over.
  return useRobotShown() ? <Buddy key={pathname} pathname={pathname} env={env} /> : null;
}

function RobotPoster() {
  return (
    <svg viewBox="0 0 100 100" className="buddy-poster" aria-hidden="true" focusable="false">
      <path d="M50 10v10" className="bp-line" />
      <circle cx="50" cy="9" r="4" className="bp-glow" />
      <rect x="22" y="20" width="56" height="42" rx="12" className="bp-shell" />
      <rect x="29" y="28" width="42" height="26" rx="7" className="bp-visor" />
      <rect x="38" y="35" width="7" height="11" rx="3" className="bp-glow" />
      <rect x="55" y="35" width="7" height="11" rx="3" className="bp-glow" />
      <rect x="33" y="66" width="34" height="22" rx="8" className="bp-shell" />
      <circle cx="50" cy="76" r="4" className="bp-glow" />
    </svg>
  );
}

function Buddy({ pathname, env }: { pathname: string; env: SceneEnv | null }) {
  const router = useRouter();
  const { reduced } = useMotionPref();
  const panelId = useId();
  const awake = useSyncExternalStore(subscribeWake, awakeNow, () => false);
  const toggle = useRef<HTMLButtonElement>(null);
  const look = useRef<[number, number]>([0, 0]);
  const mood = useRef<RobotMood>({ sleeping: false, waveUntil: 0, danceUntil: 0, talkUntil: 0 });
  const jokes = useRef({ last: -1, clicks: 0, at: 0 });
  const [open, setOpen] = useState(false);
  const [line, setLine] = useState('');
  const [formInView, setFormInView] = useState(false);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);

  // Step aside while any form on the page is on screen.
  useEffect(() => {
    const forms = document.querySelectorAll('main form');
    if (!forms.length) return undefined;
    const seen = new Set<Element>();
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => (e.isIntersecting ? seen.add(e.target) : seen.delete(e.target)));
      setFormInView(seen.size > 0);
    });
    forms.forEach((f) => io.observe(f));
    return () => io.disconnect();
  }, []);

  // Escape closes the panel and returns focus to the button.
  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      setOpen(false);
      toggle.current?.focus();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open]);

  // Times come from the click's own timestamp, which shares performance.now()'s clock (the canvas reads that).
  const say = (text: string, at: number) => {
    setLine(text);
    mood.current.talkUntil = at + 1400;
  };

  const onToggle = (e: MouseEvent) => {
    if (open) { setOpen(false); return; }
    const lost = document.querySelector('[data-robot-mood="lost"]') ? 'lost' : null;
    setLine(pageLine(pathname, lost) ?? 'Hi, I am Byte. Where to?');
    mood.current.waveUntil = e.timeStamp + 1400;
    setOpen(true);
  };

  const run = (id: ShortcutId, at: number) => {
    if (id === 'rag') { say(RAG_LINE, at); return; }
    setOpen(false);
    if (id === 'trace') {
      if (pathname === '/') { window.dispatchEvent(new Event(TRACE_EVENT)); return; }
      try { sessionStorage.setItem(TRACE_EVENT, '1'); } catch { /* storage blocked: the link still goes there */ }
      router.push('/#compiler');
      return;
    }
    const target = document.getElementById('source-check');
    target?.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' });
    target?.querySelector<HTMLInputElement>('input')?.focus({ preventScroll: true });
  };

  const joke = (e: MouseEvent) => {
    const now = e.timeStamp;
    const j = jokes.current;
    j.clicks = now - j.at < 2500 ? j.clicks + 1 : 1;
    j.at = now;
    if (j.clicks >= 5) {
      j.clicks = 0;
      mood.current.danceUntil = now + 2400;
      say(DANCE, now);
      return;
    }
    j.last = nextJoke(j.last);
    mood.current.waveUntil = now + 1200;
    say(GENERAL[j.last], now);
  };

  const hide = () => {
    setRobotShown(false);
    document.getElementById('main')?.focus({ preventScroll: true });
  };

  const onReady = useCallback(() => setReady(true), []);
  const onError = useCallback(() => setFailed(true), []);
  const show3d = open && Boolean(env?.webgl) && !failed;

  return (
    <div className="buddy" data-visible={awake && (open || !formInView)} data-open={open}>
      {open && (
        <section id={panelId} className="buddy-panel" aria-label="Byte, the site guide">
          <div className="buddy-head">
            <div className="buddy-stage" data-ready={show3d && ready} aria-hidden="true">
              <RobotPoster />
              {show3d && (
                <div className="buddy-canvas">
                  <CanvasBoundary onError={onError}>
                    <RobotCanvas active reduced={reduced} look={look} mood={mood} onReady={onReady} />
                  </CanvasBoundary>
                </div>
              )}
            </div>
            <div>
              <p className="buddy-name">Byte</p>
              <p className="faint text-sm">Site guide</p>
            </div>
          </div>
          <p role="status" className="buddy-line">{line}</p>
          <div className="buddy-actions">
            {shortcutsFor(pathname).map((id) => (
              <button key={id} type="button" className="btn btn-ghost buddy-btn" onClick={(e) => run(id, e.timeStamp)}>{SHORTCUT_LABEL[id]}</button>
            ))}
          </div>
          <div className="buddy-foot">
            <button type="button" className="text-link" onClick={joke}>Tell a joke</button>
            <button type="button" className="text-link buddy-quiet" onClick={hide}>Hide Byte</button>
          </div>
        </section>
      )}
      <button
        ref={toggle}
        type="button"
        className="buddy-toggle"
        aria-expanded={open}
        aria-controls={open ? panelId : undefined}
        aria-label={open ? 'Close Byte' : 'Open Byte, the site guide'}
        onClick={onToggle}
      >
        {open ? <CloseIcon width={22} height={22} /> : <RobotPoster />}
      </button>
    </div>
  );
}
