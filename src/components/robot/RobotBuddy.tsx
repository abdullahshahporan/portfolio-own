'use client';

import dynamic from 'next/dynamic';
import { usePathname, useRouter } from 'next/navigation';
import { useCallback, useEffect, useId, useRef, useState, useSyncExternalStore, type CSSProperties, type MouseEvent } from 'react';
import { useMotionPref } from '@/components/layout/MotionPreference';
import { CanvasBoundary, useIdleEnv, type SceneEnv } from '@/components/three/gate';
import type { RobotMood } from '@/components/three/RobotCanvas';
import { CloseIcon, PhoneIcon, WhatsAppIcon } from '@/components/ui/Icons';
import { sections, site } from '@/data/site';
import { PLAY_FILM } from '@/lib/events';
import { COMPILER_PAGE, RAG_LINE, SHORTCUT_LABEL, shortcutsFor, type ShortcutId } from './guide';
import { DANCE, GENERAL, QUIPS, TEASERS, nextJoke, nextOf, pageLine } from './jokes';
import { burst } from './show';

// Byte, the site guide: a robot button in the bottom-right corner (72 px), always on screen; on phones it is a 44 px
// button in the header, left of the menu, so it never sits on the page's text or links. It floats and blinks, and
// now and then a bubble asks for a tap (downward from the header on phones). A tap puts on a short show (confetti out of the button,
// a shout, a dance) and opens the panel, whose rows come in one after another: the character, a line for the section
// on screen, Call and WhatsApp buttons with the owner's number, and a few shortcuts; jokes are a secondary action.
// Poking the character in the panel dances again. The mobile menu sits above Byte.
// The 3D character loads only when the panel is opened; until then, and without WebGL, an SVG stands in.
// Under reduced motion it keeps still: no float, confetti, shout or dance.

const RobotCanvas = dynamic(() => import('@/components/three/RobotCanvas'), { ssr: false });

const PIECES = burst();
const FIRST_TEASE = 6000; // ms after Byte arrives
const TEASE_FOR = 5200; // the bubble fades itself out at the end of this
const BUSY_RETRY = 3000;
const TYPING = 'input, textarea, select, [contenteditable="true"]';
const teaseGap = () => 18000 + Math.random() * 14000;

const PHONE = '(max-width: 670px)';
const CALL = `tel:${site.phone}`;
const WHATSAPP = `https://wa.me/${site.phone.replace(/\D/g, '')}?text=${encodeURIComponent('Hi Abdullah, I found you through your portfolio.')}`;

/**
 * Whether the bubble would cover a control marked data-byte-avoid (the story's and the film's playback bars). The
 * bubble sits above Byte, or below it on phones, where Byte is in the header (globals.css, .buddy-tease); this is
 * that spot with some margin.
 */
function bubbleWouldCover(toggle: HTMLElement | null) {
  if (!toggle) return false;
  const t = toggle.getBoundingClientRect();
  const zone = window.matchMedia(PHONE).matches
    ? { left: 0, right: window.innerWidth, top: t.bottom, bottom: t.bottom + 110 }
    : { left: t.right - 290, right: t.right, top: t.top - 110, bottom: t.top };
  return [...document.querySelectorAll('[data-byte-avoid]')].some((el) => {
    const r = el.getBoundingClientRect();
    return r.width > 0 && r.left < zone.right && zone.left < r.right && r.top < zone.bottom && zone.top < r.bottom;
  });
}

/**
 * Byte keeps quiet while the visitor reads the research (any of it on screen) or has the explainer's transcript open:
 * no bubble then, and one already showing goes away. A tap still opens the panel, and Byte keeps its idle float.
 */
function readingResearch() {
  if (document.querySelector('.film-transcript[open]')) return true;
  const r = document.getElementById('research')?.getBoundingClientRect();
  return r ? r.top < window.innerHeight && r.bottom > 0 : false;
}

/** The section under the middle of the window (the header's scroll spy uses the same line), for Byte's opening line. */
const sectionInView = () => {
  const y = window.innerHeight * 0.45;
  return sections.find(({ id }) => {
    const r = document.getElementById(id)?.getBoundingClientRect();
    return r ? r.top <= y && r.bottom > y : false;
  })?.id ?? null;
};

const subscribeNever = () => () => {};

export function RobotBuddy() {
  const pathname = usePathname();
  const env = useIdleEnv(1200);
  // Always on screen, but only after hydration (the server renders nothing). Keyed by page, so the panel closes
  // on navigation and the form check starts over.
  const client = useSyncExternalStore(subscribeNever, () => true, () => false);
  return client ? <Buddy key={pathname} pathname={pathname} env={env} /> : null;
}

function RobotPoster() {
  // Two of these can be on the page at once (the button and the panel), so the shading gets its own id.
  const shade = `bp${useId().replace(/[^\w-]/g, '')}`;
  return (
    <svg viewBox="0 0 100 100" className="buddy-poster" aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id={shade} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" className="bp-hi" />
          <stop offset="1" className="bp-lo" />
        </linearGradient>
      </defs>
      <path d="M50 19V11" className="bp-line" />
      <circle cx="50" cy="8" r="4.5" className="bp-glow bp-tip" />
      <rect x="13" y="31" width="9" height="17" rx="4" className="bp-ear" />
      <rect x="78" y="31" width="9" height="17" rx="4" className="bp-ear" />
      <rect x="20" y="18" width="60" height="44" rx="14" fill={`url(#${shade})`} />
      <rect x="27" y="26" width="46" height="28" rx="9" className="bp-visor" />
      <g className="bp-eyes">
        <rect x="36" y="32" width="8" height="12" rx="4" className="bp-glow" />
        <rect x="56" y="32" width="8" height="12" rx="4" className="bp-glow" />
      </g>
      <path d="M44 48q6 4 12 0" className="bp-smile" />
      <path d="M33 73q-8 2-11 10" className="bp-arm" />
      <path d="M67 73q8 2 11 10" className="bp-arm bp-arm-r" />
      <rect x="33" y="64" width="34" height="24" rx="9" fill={`url(#${shade})`} />
      <circle cx="50" cy="76" r="4" className="bp-glow bp-heart" />
    </svg>
  );
}

function Buddy({ pathname, env }: { pathname: string; env: SceneEnv | null }) {
  const router = useRouter();
  const { reduced } = useMotionPref();
  const panelId = useId();
  const toggle = useRef<HTMLButtonElement>(null);
  const look = useRef<[number, number]>([0, 0]);
  const mood = useRef<RobotMood>({ sleeping: false, waveUntil: 0, danceUntil: 0, talkUntil: 0 });
  const jokes = useRef({ last: -1, clicks: 0, at: 0 });
  const teasing = useRef({ last: -1, count: 0 });
  const [open, setOpen] = useState(false);
  const [line, setLine] = useState('');
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
  const [tease, setTease] = useState<{ n: number; text: string } | null>(null);
  const [show, setShow] = useState({ n: 0, quip: -1, burst: 0 });

  // Escape closes the panel and returns focus to the button.
  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      setOpen(false);
      toggle.current?.focus();
    };
    // Opening the site menu closes the panel, so the two never sit on top of each other (on phones Byte is beside it).
    const onPointer = (e: PointerEvent) => {
      if (e.target instanceof Element && e.target.closest('.menu-btn')) setOpen(false);
    };
    document.addEventListener('keydown', onKey);
    document.addEventListener('pointerdown', onPointer);
    return () => {
      document.removeEventListener('keydown', onKey);
      document.removeEventListener('pointerdown', onPointer);
    };
  }, [open]);

  // Now and then, while the panel is closed, a bubble asks for a tap: the first a few seconds after Byte arrives,
  // then every 18 to 32 s. It waits while the tab is hidden, a field has focus (the contact form), the research is on
  // screen or its transcript open, or its spot would cover a playback bar (on small phones the story's sits level
  // with Byte until the visitor scrolls on).
  useEffect(() => {
    if (open) return undefined;
    let timer = 0;
    const later = (ms: number, then: () => void) => { timer = window.setTimeout(then, ms); };
    const speak = () => {
      const busy = document.hidden || document.activeElement?.matches(TYPING) || document.querySelector('.site-nav[data-open="true"]');
      if (busy || readingResearch() || bubbleWouldCover(toggle.current)) { later(BUSY_RETRY, speak); return; }
      const t = teasing.current;
      t.last = nextOf(TEASERS.length, t.last);
      t.count += 1;
      setTease({ n: t.count, text: TEASERS[t.last] });
      later(TEASE_FOR, () => { setTease(null); later(teaseGap(), speak); });
    };
    later(teasing.current.count === 0 ? FIRST_TEASE : teaseGap(), speak);
    return () => window.clearTimeout(timer);
  }, [open]);

  // A bubble already showing goes when the visitor scrolls into the research or opens the transcript.
  useEffect(() => {
    if (!tease) return undefined;
    const check = () => { if (readingResearch()) setTease(null); };
    window.addEventListener('scroll', check, { passive: true });
    document.addEventListener('toggle', check, true);
    return () => {
      window.removeEventListener('scroll', check);
      document.removeEventListener('toggle', check, true);
    };
  }, [tease]);

  // Times come from the click's own timestamp, which shares performance.now()'s clock (the canvas reads that).
  const say = (text: string, at: number) => {
    setLine(text);
    mood.current.talkUntil = at + 1400;
  };

  // A tap's show: a shout over the character and a dance while it waves (the 3D character reads these times; the
  // SVG stand-in dances in CSS), with confetti out of the button when the tap opened the panel.
  const perform = (at: number, confetti: boolean) => {
    setShow({ n: show.n + 1, quip: nextOf(QUIPS.length, show.quip), burst: confetti ? show.burst + 1 : show.burst });
    mood.current.danceUntil = at + 1800;
    mood.current.waveUntil = at + 2600;
  };

  const openPanel = (at: number) => {
    const lost = document.querySelector('[data-robot-mood="lost"]') ? 'lost' : null;
    setLine(pageLine(pathname, lost, sectionInView()) ?? 'Hi, I am Byte. Where to?');
    setTease(null);
    perform(at, true);
    setOpen(true);
  };

  const onToggle = (e: MouseEvent) => {
    if (open) { setOpen(false); return; }
    openPanel(e.timeStamp);
  };

  const run = (id: ShortcutId, at: number) => {
    if (id === 'rag') {
      if (pathname !== '/') {
        try { sessionStorage.setItem(PLAY_FILM, '1'); } catch { /* storage blocked: the link still goes there */ }
        setOpen(false);
        router.push('/#research');
        return;
      }
      window.dispatchEvent(new Event(PLAY_FILM));
      // On a phone the open panel would cover the film; on wider screens Byte sums it up while it plays.
      if (window.matchMedia(PHONE).matches) setOpen(false);
      else say(RAG_LINE, at);
      return;
    }
    setOpen(false);
    if (id === 'compiler') {
      router.push(COMPILER_PAGE);
      return;
    }
    const target = document.getElementById('source-check');
    target?.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' });
    target?.querySelector<HTMLButtonElement>('.switch')?.focus({ preventScroll: true });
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

  const onReady = useCallback(() => setReady(true), []);
  const onError = useCallback(() => setFailed(true), []);
  const show3d = open && Boolean(env?.webgl) && !failed;

  return (
    <div className="buddy" data-open={open} data-tease={tease !== null && !open}>
      {open && (
        <section id={panelId} className="buddy-panel" aria-label="Byte, the site guide">
          <div className="buddy-head">
            {/* Poking the character dances again: a pointer toy, so it stays hidden from assistive tech like the stage. */}
            <div className="buddy-stage" data-ready={show3d && ready} aria-hidden="true" onClick={(e) => perform(e.timeStamp, false)}>
              <div key={`dance-${show.n}`} className="buddy-dance"><RobotPoster /></div>
              {show3d && (
                <div className="buddy-canvas">
                  <CanvasBoundary onError={onError}>
                    <RobotCanvas active reduced={reduced} look={look} mood={mood} onReady={onReady} />
                  </CanvasBoundary>
                </div>
              )}
              {show.quip >= 0 && !reduced && <span key={`quip-${show.n}`} className="buddy-quip">{QUIPS[show.quip]}</span>}
            </div>
            <div>
              <p className="buddy-name">Byte</p>
              <p className="faint text-sm">Site guide</p>
            </div>
          </div>
          <p role="status" className="buddy-line">{line}</p>
          <div className="buddy-contact">
            <p className="buddy-contact-label">Talk to Abdullah: <span className="buddy-number">{site.phoneDisplay}</span></p>
            <div className="buddy-contact-row">
              <a className="btn btn-primary buddy-call" href={CALL}><PhoneIcon />Call</a>
              <a className="btn btn-ghost buddy-wa" href={WHATSAPP} target="_blank" rel="noreferrer"><WhatsAppIcon />WhatsApp</a>
            </div>
          </div>
          <div className="buddy-actions">
            {shortcutsFor(pathname).map((id) => (
              <button key={id} type="button" className="btn btn-ghost buddy-btn" onClick={(e) => run(id, e.timeStamp)}>{SHORTCUT_LABEL[id]}</button>
            ))}
          </div>
          <div className="buddy-foot">
            <button type="button" className="text-link" onClick={joke}>Tell a joke</button>
          </div>
        </section>
      )}
      <div className="buddy-dock">
        {tease && !open && (
          // The same as tapping Byte, for a pointer; keyboard and screen-reader users have the button itself.
          <p key={tease.n} className="buddy-tease" aria-hidden="true" onClick={(e) => openPanel(e.timeStamp)}>{tease.text}</p>
        )}
        {show.burst > 0 && !reduced && (
          <span key={show.burst} className="buddy-confetti" aria-hidden="true">
            {PIECES.map((p, i) => (
              <i key={i} style={{ '--a': `${p.angle}deg`, '--d': `${p.distance}px`, '--s': `${p.spin}deg`, animationDelay: `${p.delay}ms` } as CSSProperties} />
            ))}
          </span>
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
          {open ? <CloseIcon width={24} height={24} /> : <RobotPoster />}
        </button>
      </div>
    </div>
  );
}
