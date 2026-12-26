'use client';

import Image from 'next/image';
import {
  useCallback, useEffect, useId, useLayoutEffect, useRef, useState,
  type CSSProperties, type FocusEvent, type KeyboardEvent, type PointerEvent, type ReactNode,
} from 'react';
import { useMotionPref } from '@/components/layout/MotionPreference';
import { ChevronIcon, CloseIcon, PauseIcon, PlayIcon } from '@/components/ui/Icons';
import { Magnetic } from '@/components/ui/Magnetic';
import { usePageVisible } from '@/components/ui/usePageVisible';
import { STORY_SECONDS, chapterSeconds, chapterStarts, chapters } from '@/data/journey';
import { cinematography, coverRect } from '@/lib/cinema';
import { beatIndexAt } from '@/lib/film';
import { gsap, MOTION_OK, useGSAP } from '@/lib/gsap';

const ART_RATIO = 830 / 464;
/** Autoplay waits this long after the page loads, so the first frame and the name settle first. */
const AUTOPLAY_DELAY = 700;
/** The text of each chapter fades out over its last moments, before the next one rises in. */
const TEXT_FADE = 0.3;
/** A sideways swipe of at least this many pixels changes the chapter. */
const SWIPE = 48;
const vars = (v: Record<string, string | number>) => v as CSSProperties;
const two = (n: number) => String(n).padStart(2, '0');

type Shot = { current: number; previous: number };

// The homepage opener from the cinematic kit: an intro and seven illustrated chapters, 38 seconds in all. Each scene
// drifts in a slow push-in and keeps moving while it dissolves into the next; a light layer is drawn over the art;
// each title rises line by line and fades before the next. The way on to the work ("View work", "See the research")
// stays in one place through every chapter, outside the words that fade.
// It plays by itself on every screen and loops (the button offers Pause from the first frame), and holds still:
// - while it is mostly scrolled away, the tab is hidden or the chapter list is open;
// - while keyboard focus is on a link in its text, so the link does not vanish under the reader (a note says so);
// - after Pause or Escape, until Play. A reload or a new visit starts it again.
// A mouse resting on the words does not hold it.
// Controls: "03 / 08 Khulna" opens the list of chapters; a line per chapter, filling as it plays, jumps there; a
// sideways swipe on the picture moves one chapter; the round Pause button's ring fills with the current chapter.
// Picking a chapter never changes playing or paused. Under reduced motion it still moves on by itself, as plain
// cuts with no push-in and no light (the stylesheet stills the rest).
// The name and the sentence stay in the accessibility tree while the chapters run; scenes 1 to 7 load once
// playback starts or a chapter is picked.
// Around it: a warm spotlight sweeps in over the picture on load, "View work" pulls toward a mouse, and scrolling on
// drifts the stage down at a slower pace than the page while its words fade (GSAP ScrollTrigger, scrubbed).
export function StoryPlayer({ intro }: { intro: ReactNode }) {
  const { reduced } = useMotionPref();
  const pageVisible = usePageVisible();
  const sheetId = useId();
  const [shot, setShot] = useState<Shot>({ current: 0, previous: -1 });
  // The visitor's own Play or Pause in this page view; null means automatic.
  const [choice, setChoice] = useState<boolean | null>(null);
  const [autoReady, setAutoReady] = useState(false);
  const [onScreen, setOnScreen] = useState(false);
  const [focusHeld, setFocusHeld] = useState(false);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [primed, setPrimed] = useState(false);

  const root = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const specks = useRef<HTMLCanvasElement>(null);
  const ring = useRef<SVGCircleElement>(null);
  const chapterButton = useRef<HTMLButtonElement>(null);
  const sheet = useRef<HTMLDivElement>(null);
  const swipe = useRef<{ x: number; y: number } | null>(null);
  const time = useRef(0);
  const shown = useRef(0);
  const art = useRef<{ x: number; y: number; w: number; h: number } | null>(null);

  // Scrolling on: the stage sinks at a quarter of the page's pace and the words fade, so the next section slides over.
  useGSAP(() => {
    const mm = gsap.matchMedia();
    mm.add(MOTION_OK, () => {
      const words = stage.current?.querySelector('.stage-content');
      const tl = gsap.timeline({ scrollTrigger: { trigger: root.current, start: 'top top', end: 'bottom top', scrub: 0.4 } });
      tl.to(stage.current, { yPercent: 24, ease: 'none' }, 0);
      if (words) tl.to(words, { opacity: 0.12, ease: 'power1.in' }, 0);
    });
    return () => mm.revert();
  }, { scope: root });

  const chapter = shot.current;
  /** Running as far as the visitor is concerned (also while autoplay waits to start): the button offers Pause. */
  const active = choice ?? true;
  const playing = active && (choice === true || autoReady) && onScreen && pageVisible && !focusHeld && !sheetOpen;
  const held = active && onScreen && pageVisible && focusHeld && !sheetOpen;
  const away = chapter > 0;

  /** Move the story to `t` seconds: the progress lines, the ring and the text fade directly, the chapter through state. */
  const show = useCallback((t: number) => {
    time.current = t;
    const n = beatIndexAt(t, chapterStarts);
    const into = t - chapterStarts[n];
    root.current?.style.setProperty('--t', t.toFixed(3));
    root.current?.style.setProperty('--copy-alpha', Math.max(0, Math.min(1, (chapterSeconds[n] - into) / TEXT_FADE)).toFixed(3));
    ring.current?.style.setProperty('stroke-dashoffset', (1 - Math.max(0, Math.min(1, into / chapterSeconds[n]))).toFixed(4));
    if (n !== shown.current) {
      shown.current = n;
      setShot((s) => ({ current: n, previous: s.current }));
    }
  }, []);

  /** Where the current chapter's art sits on the light canvas, measured when the chapter or the size changes. */
  const measure = useCallback(() => {
    const canvas = specks.current;
    const img = stage.current?.querySelector<HTMLImageElement>(`.frame[data-n="${shown.current}"] img`);
    if (!canvas || !img) { art.current = null; return; }
    const c = canvas.getBoundingClientRect();
    const r = img.getBoundingClientRect();
    const [px = 50, py = 50] = getComputedStyle(img).objectPosition.split(' ').map((v) => parseFloat(v));
    art.current = coverRect({ x: r.left - c.left, y: r.top - c.top, w: r.width, h: r.height }, ART_RATIO, px / 100, py / 100);
  }, []);

  const clearLight = useCallback(() => {
    const canvas = specks.current;
    canvas?.getContext('2d')?.clearRect(0, 0, canvas.width, canvas.height);
  }, []);

  const toggle = () => setChoice(!active);

  /** Jump to a chapter and carry on as before, playing or paused. */
  const choose = (i: number) => {
    setPrimed(true);
    show(chapterStarts[i]);
  };

  const closeSheet = (refocus: boolean) => {
    setSheetOpen(false);
    if (refocus) chapterButton.current?.focus();
  };

  const onKeyDown = (e: KeyboardEvent<HTMLElement>) => {
    if (e.key !== 'Escape') return;
    if (sheetOpen) closeSheet(true);
    else if (active) setChoice(false);
  };

  // A sideways swipe on the picture or the words moves one chapter, looping round; an upward or downward one is
  // left to the page (touch-action: pan-y in the CSS), so scrolling is never blocked. Mice and the controls are left out.
  const onSwipeStart = (e: PointerEvent<HTMLDivElement>) => {
    const onControls = e.target instanceof Element && e.target.closest('.story-hud');
    swipe.current = e.pointerType === 'mouse' || onControls ? null : { x: e.clientX, y: e.clientY };
  };
  const onSwipeEnd = (e: PointerEvent<HTMLDivElement>) => {
    const start = swipe.current;
    swipe.current = null;
    if (!start) return;
    const dx = e.clientX - start.x;
    const dy = e.clientY - start.y;
    if (Math.abs(dx) < SWIPE || Math.abs(dx) < Math.abs(dy) * 1.4) return;
    choose((chapter + (dx < 0 ? 1 : chapters.length - 1)) % chapters.length);
  };

  useEffect(() => {
    const timer = window.setTimeout(() => setAutoReady(true), AUTOPLAY_DELAY);
    return () => clearTimeout(timer);
  }, []);

  // The chapter list: focus goes to the current chapter; a press outside it closes it. It is only as tall as the
  // room between the fixed header and the controls, so its top is never under the header (it scrolls inside). The
  // page scrolling on by more than a little closes it, before it can slide up under the header.
  useEffect(() => {
    if (!sheetOpen) return undefined;
    const el = sheet.current;
    if (el) {
      const header = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--nav-h')) || 0;
      el.style.maxHeight = `${Math.max(140, el.getBoundingClientRect().bottom - header - 10)}px`;
    }
    el?.querySelector<HTMLButtonElement>('[aria-current="step"]')?.focus({ preventScroll: true });
    const onPointer = (event: globalThis.PointerEvent) => {
      const target = event.target as Node;
      if (!sheet.current?.contains(target) && !chapterButton.current?.contains(target)) setSheetOpen(false);
    };
    const from = window.scrollY;
    const onScroll = () => {
      if (Math.abs(window.scrollY - from) < 48) return;
      setSheetOpen(false);
      chapterButton.current?.focus({ preventScroll: true });
    };
    document.addEventListener('pointerdown', onPointer);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      document.removeEventListener('pointerdown', onPointer);
      window.removeEventListener('scroll', onScroll);
    };
  }, [sheetOpen]);

  // Playback: one animation frame loop, only while playing. At the end it loops back to the intro.
  useEffect(() => {
    if (!playing) return undefined;
    const ctx = specks.current?.getContext('2d') ?? null;
    let raf = 0;
    let prev: number | null = null;
    const step = (ts: number) => {
      if (prev === null) {
        setPrimed(true);
      } else {
        let t = time.current + Math.min(0.1, (ts - prev) / 1000);
        if (t >= STORY_SECONDS) t -= STORY_SECONDS;
        if (ctx && !reduced) {
          ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height);
          const a = art.current;
          const n = beatIndexAt(t, chapterStarts);
          if (a) cinematography(ctx, t - chapterStarts[n], chapterSeconds[n], ctx.canvas.width, ctx.canvas.height, a.x, a.y, a.w, a.h, n);
        }
        show(t);
      }
      prev = ts;
      raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => {
      cancelAnimationFrame(raf);
      clearLight();
    };
  }, [playing, reduced, show, clearLight]);

  // Hold while the story has mostly scrolled away. Size the light canvas at 1x.
  useEffect(() => {
    const io = new IntersectionObserver(([entry]) => setOnScreen(entry.intersectionRatio >= 0.16), { threshold: [0, 0.16, 0.5] });
    const sizer = new ResizeObserver(() => {
      const canvas = specks.current;
      if (canvas) {
        canvas.width = canvas.clientWidth;
        canvas.height = canvas.clientHeight;
      }
      measure();
    });
    if (stage.current) {
      io.observe(stage.current);
      sizer.observe(stage.current);
    }
    show(0);
    return () => {
      io.disconnect();
      sizer.disconnect();
    };
  }, [measure, show]);

  useLayoutEffect(() => {
    measure();
  }, [chapter, primed, measure]);

  // Keyboard focus on a link in the text holds the story, so the link stays put while it is focused.
  const holdProps = {
    onFocus: (e: FocusEvent<HTMLElement>) => { if (e.target.matches(':focus-visible')) setFocusHeld(true); },
    onBlur: (e: FocusEvent<HTMLElement>) => {
      if (!(e.relatedTarget instanceof Node && e.currentTarget.contains(e.relatedTarget))) setFocusHeld(false);
    },
  };

  const label = active ? 'Pause story' : 'Play story';
  const current = chapters[chapter];
  const frameState = (i: number) => (i === chapter ? 'active' : i === shot.previous ? 'leaving' : 'idle');

  return (
    <section
      ref={root}
      id="story"
      className="story"
      data-playing={playing}
      aria-labelledby="story-title"
      onKeyDown={onKeyDown}
    >
      <div
        ref={stage}
        className="stage"
        onPointerDown={onSwipeStart}
        onPointerUp={onSwipeEnd}
        onPointerCancel={() => { swipe.current = null; }}
      >
        <div className="frames" aria-hidden="true">
          {chapters.map((c, i) => (
            <div key={c.id} className="frame" data-n={i} data-state={frameState(i)} style={vars({ '--shot': `${chapterSeconds[i]}s` })}>
              {(i === 0 || primed) && (
                <Image
                  className="frame-art"
                  src={c.image}
                  alt=""
                  width={830}
                  height={464}
                  sizes="(max-width: 670px) 170vw, 120vw"
                  loading="eager"
                  fetchPriority={i === 0 ? 'high' : 'auto'}
                  style={vars({ '--focus': `${c.focus}%`, '--fx': c.focus / 100 })}
                />
              )}
            </div>
          ))}
        </div>
        <div className="shade" />
        <div className="veil" />
        <div className="spotlight" aria-hidden="true" />
        <canvas ref={specks} className="specks" aria-hidden="true" />
        <div className="grain" aria-hidden="true" />

        <div className="stage-content container-x">
          <div className="story-copy">
            {/* Out of sight while a chapter shows, but never out of the accessibility tree: the page's h1 lives here. */}
            <div className="intro latest" data-away={away} {...holdProps}>
              {intro}
            </div>

            {/* Always present; it announces each chapter only while the story is paused, so playback stays quiet. */}
            <div className="chapter" aria-live={playing ? 'off' : 'polite'} {...holdProps}>
              {chapter > 0 && current.title && (
                <div key={current.id} className="scene-text">
                  <p className="story-meta">{current.meta}</p>
                  <h2>
                    <span className="line"><span>{current.title[0]}</span></span>{' '}
                    <em className="line"><span>{current.title[1]}</span></em>
                  </h2>
                  <p>{current.text}</p>
                  {current.link && <a className="text-link" href={current.link.href}>{current.link.label}</a>}
                </div>
              )}
            </div>
          </div>

          <div className="story-actions">
            <Magnetic><a className="btn btn-primary" href="#projects">View work</a></Magnetic>
            <a className="text-link" href="#research">See the research</a>
          </div>

          <div className="story-hud needs-js" data-byte-avoid="">
            <div className="story-now">
              <button
                ref={chapterButton}
                type="button"
                className="story-chapter"
                aria-expanded={sheetOpen}
                aria-controls={sheetOpen ? sheetId : undefined}
                aria-haspopup="dialog"
                onClick={() => setSheetOpen((o) => !o)}
              >
                <span className="sr-only">Chapter </span>
                <span className="story-count">{two(chapter + 1)} / {two(chapters.length)}</span>
                <span className="story-chapter-name">{current.label}</span>
                <ChevronIcon />
              </button>
              {held && <span className="story-held">Held to read</span>}
            </div>

            <ol className="beats" aria-label="Chapters">
              {chapters.map((c, i) => (
                <li key={c.id}>
                  <button
                    type="button"
                    className="beat"
                    aria-label={`${c.label}, chapter ${i + 1} of ${chapters.length}`}
                    aria-current={i === chapter ? 'step' : undefined}
                    onClick={() => choose(i)}
                    style={vars({ '--s': chapterStarts[i], '--d': chapterSeconds[i] })}
                  >
                    <span className="beat-label" aria-hidden="true">{c.label}</span>
                    <span className="beat-line" aria-hidden="true"><span /></span>
                  </button>
                </li>
              ))}
            </ol>

            <button type="button" className="story-toggle" aria-label={label} onClick={toggle}>
              {/* A full circle always, and over it the current chapter's progress. */}
              <svg className="story-ring" viewBox="0 0 48 48" aria-hidden="true" focusable="false">
                <circle className="story-ring-track" cx="24" cy="24" r="21.5" />
                <circle ref={ring} className="story-ring-fill" cx="24" cy="24" r="21.5" pathLength={1} />
              </svg>
              {active ? <PauseIcon /> : <PlayIcon />}
            </button>

            {sheetOpen && (
              <div ref={sheet} id={sheetId} className="story-sheet" role="dialog" aria-label="Chapters">
                <div className="story-sheet-head">
                  <p>Chapters</p>
                  <button type="button" className="story-sheet-close" aria-label="Close the chapter list" onClick={() => closeSheet(true)}>
                    <CloseIcon />
                  </button>
                </div>
                <ol>
                  {chapters.map((c, i) => (
                    <li key={c.id}>
                      <button
                        type="button"
                        aria-current={i === chapter ? 'step' : undefined}
                        onClick={() => { choose(i); closeSheet(true); }}
                      >
                        <span className="story-count">{two(i + 1)}</span>
                        {c.label}
                      </button>
                    </li>
                  ))}
                </ol>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
