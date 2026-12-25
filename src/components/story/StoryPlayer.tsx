'use client';

import Image from 'next/image';
import {
  useCallback, useEffect, useLayoutEffect, useRef, useState,
  type CSSProperties, type FocusEvent, type PointerEvent, type ReactNode,
} from 'react';
import { useMotionPref } from '@/components/layout/MotionPreference';
import { PauseIcon, PlayIcon, ReplayIcon } from '@/components/ui/Icons';
import { usePageVisible } from '@/components/ui/usePageVisible';
import { STORY_SECONDS, chapterSeconds, chapterStarts, chapters } from '@/data/journey';
import { cinematography, coverRect } from '@/lib/cinema';
import { beatIndexAt } from '@/lib/film';

const ART_RATIO = 830 / 464;
/** Autoplay waits this long after the page loads, so the first frame and the name settle first. */
const AUTOPLAY_DELAY = 700;
/** The text of each chapter fades out over its last moments, before the next one rises in. */
const TEXT_FADE = 0.3;
const vars = (v: Record<string, string | number>) => v as CSSProperties;

type Shot = { current: number; previous: number };

// The homepage opener from the cinematic kit: an intro and seven illustrated chapters. Each scene drifts in a slow
// push-in and keeps moving while it dissolves into the next; a light layer is drawn over the art; each title rises
// line by line and fades before the next. The story plays by itself and loops, and holds still:
// - while it is mostly scrolled away, or the tab is hidden;
// - while the pointer rests on the text, or keyboard focus is on a link in it, so nothing moves under the reader;
// - after Pause or Escape, until Play.
// The only controls are thin chapter lines and a small pause button. Under reduced motion it waits for Play and
// stops at the end. The name and the sentence stay in the accessibility tree while the chapters run; scenes 1 to 7
// load once playback starts or a chapter is picked.
export function StoryPlayer({ intro }: { intro: ReactNode }) {
  const { reduced } = useMotionPref();
  const pageVisible = usePageVisible();
  const [shot, setShot] = useState<Shot>({ current: 0, previous: -1 });
  // The visitor's own Play or Pause; null means automatic.
  const [choice, setChoice] = useState<boolean | null>(null);
  const [autoReady, setAutoReady] = useState(false);
  const [onScreen, setOnScreen] = useState(false);
  const [focusHeld, setFocusHeld] = useState(false);
  const [hoverHeld, setHoverHeld] = useState(false);
  const [ended, setEnded] = useState(false);
  const [primed, setPrimed] = useState(false);

  const root = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const specks = useRef<HTMLCanvasElement>(null);
  const time = useRef(0);
  const shown = useRef(0);
  const art = useRef<{ x: number; y: number; w: number; h: number } | null>(null);

  const chapter = shot.current;
  const wants = choice ?? (autoReady && !reduced);
  /** Running as far as the visitor is concerned: the button offers Pause. */
  const active = wants && !ended;
  const playing = active && onScreen && pageVisible && !focusHeld && !hoverHeld;
  const away = chapter > 0;

  /** Move the story to `t` seconds: the progress lines and the text fade directly, the chapter through state. */
  const show = useCallback((t: number) => {
    time.current = t;
    const n = beatIndexAt(t, chapterStarts);
    const left = chapterStarts[n] + chapterSeconds[n] - t;
    root.current?.style.setProperty('--t', t.toFixed(3));
    root.current?.style.setProperty('--copy-alpha', Math.max(0, Math.min(1, left / TEXT_FADE)).toFixed(3));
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

  const toggle = () => {
    if (active) {
      setChoice(false);
      return;
    }
    if (ended || time.current >= STORY_SECONDS - 0.05) show(0);
    setEnded(false);
    setChoice(true);
  };

  /** A chapter line: jump there and carry on as before, playing or paused. */
  const choose = (i: number) => {
    setEnded(false);
    setPrimed(true);
    show(chapterStarts[i]);
  };

  useEffect(() => {
    const timer = window.setTimeout(() => setAutoReady(true), AUTOPLAY_DELAY);
    return () => clearTimeout(timer);
  }, []);

  // Playback: one animation frame loop, only while playing. It loops back to the intro, except under reduced motion.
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
        if (t >= STORY_SECONDS) {
          if (reduced) {
            show(STORY_SECONDS);
            setEnded(true);
            return;
          }
          t -= STORY_SECONDS;
        }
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

  // The text holds the story while someone reads it: the mouse rests on it, or keyboard focus is on its links.
  const holdProps = {
    onFocus: (e: FocusEvent<HTMLElement>) => { if (e.target.matches(':focus-visible')) setFocusHeld(true); },
    onBlur: (e: FocusEvent<HTMLElement>) => {
      if (!(e.relatedTarget instanceof Node && e.currentTarget.contains(e.relatedTarget))) setFocusHeld(false);
    },
    onPointerEnter: (e: PointerEvent<HTMLElement>) => { if (e.pointerType === 'mouse') setHoverHeld(true); },
    onPointerLeave: () => setHoverHeld(false),
  };

  const label = active ? 'Pause story' : ended ? 'Replay story' : 'Play story';
  const current = chapters[chapter];
  const frameState = (i: number) => (i === chapter ? 'active' : i === shot.previous ? 'leaving' : 'idle');

  return (
    <section
      ref={root}
      id="story"
      className="story"
      data-playing={playing}
      aria-labelledby="story-title"
      onKeyDown={(e) => { if (e.key === 'Escape') setChoice(false); }}
    >
      <div ref={stage} className="stage">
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
                  style={vars({ '--focus': `${c.focus}%` })}
                />
              )}
            </div>
          ))}
        </div>
        <div className="shade" />
        <div className="veil" />
        <canvas ref={specks} className="specks" aria-hidden="true" />
        <div className="grain" aria-hidden="true" />

        <div className="stage-content container-x">
          {/* Out of sight while a chapter shows, but never out of the accessibility tree: the page's h1 lives here. */}
          <div className="intro latest" data-away={away} {...holdProps}>
            {intro}
            <div className="story-actions" hidden={away}>
              <a className="btn btn-primary" href="#projects">View work</a>
              <a className="text-link" href="#research">See the research</a>
            </div>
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

          <div className="story-hud needs-js" data-byte-avoid="">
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
            <button type="button" className="ctrl story-toggle" aria-label={label} onClick={toggle}>
              {active ? <PauseIcon /> : ended ? <ReplayIcon /> : <PlayIcon />}
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
