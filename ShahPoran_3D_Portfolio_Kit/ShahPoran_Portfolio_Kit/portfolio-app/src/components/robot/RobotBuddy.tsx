'use client';

import dynamic from 'next/dynamic';
import { usePathname } from 'next/navigation';
import { useCallback, useEffect, useRef, useState } from 'react';
import { useMotionPref } from '@/components/layout/MotionPreference';
import { CanvasBoundary, useIdleEnv, useOnScreen } from '@/components/three/gate';
import type { RobotMood } from '@/components/three/RobotCanvas';
import { CloseIcon } from '@/components/ui/Icons';
import { DANCE, GENERAL, WAKE, nextJoke, pageLine } from './jokes';
import { setRobotShown, useRobotShown } from './robotStore';

// Byte, the site robot. A small 3D canvas behind a real button: click for a joke, five quick clicks for a dance.
// It follows a fine pointer with its eyes, sleeps after a quiet spell and wakes on any activity.
// The canvas loads after the page is idle; until then (or without WebGL) an SVG stands in.

const RobotCanvas = dynamic(() => import('@/components/three/RobotCanvas'), { ssr: false });

const SLEEP_AFTER = 22_000;
const BUBBLE_FOR = 6_000;
const clamp = (v: number) => Math.max(-1, Math.min(1, v));

export function RobotBuddy() {
  return useRobotShown() ? <Buddy /> : null;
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

function Buddy() {
  const pathname = usePathname();
  const { reduced } = useMotionPref();
  const holder = useRef<HTMLDivElement>(null);
  const env = useIdleEnv(1200);
  const active = useOnScreen(holder, '0px');
  const look = useRef<[number, number]>([0, 0]);
  const mood = useRef<RobotMood>({ sleeping: false, waveUntil: 0, danceUntil: 0, talkUntil: 0 });
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
  const [sleeping, setSleeping] = useState(false);
  const [line, setLine] = useState('');
  const [open, setOpen] = useState(false);
  const clicks = useRef({ n: 0, at: 0 });
  const wokeAt = useRef(-Infinity);
  const lastJoke = useRef(-1);
  const toldPage = useRef<string | null>(null);
  const hideTimer = useRef<ReturnType<typeof setTimeout>>(undefined);

  // Pointer following (fine pointers only) and the idle timer that puts the robot to sleep.
  useEffect(() => {
    const fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    const m = mood.current;
    let timer: ReturnType<typeof setTimeout>;
    const sleep = () => { m.sleeping = true; setSleeping(true); };
    let last = 0;
    const activity = () => {
      const now = performance.now();
      if (now - last < 400) return;
      last = now;
      if (m.sleeping) {
        m.sleeping = false;
        m.waveUntil = now + 1200; // a sleepy wave on waking
        wokeAt.current = now;
        setSleeping(false);
      }
      clearTimeout(timer);
      timer = setTimeout(sleep, SLEEP_AFTER);
    };
    let center: [number, number] | null = null;
    const measure = () => {
      const r = holder.current?.getBoundingClientRect();
      center = r ? [r.left + r.width / 2, r.top + r.height / 2] : null;
    };
    const onMove = (e: PointerEvent) => {
      if (fine) {
        if (!center) measure();
        if (center) look.current = [clamp((e.clientX - center[0]) / (window.innerWidth * 0.5)), clamp((e.clientY - center[1]) / (window.innerHeight * 0.5))];
      }
      activity();
    };
    const onResize = () => { center = null; };
    timer = setTimeout(sleep, SLEEP_AFTER);
    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('pointerdown', activity, { passive: true });
    window.addEventListener('keydown', activity);
    window.addEventListener('scroll', activity, { passive: true });
    window.addEventListener('resize', onResize);
    return () => {
      clearTimeout(timer);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerdown', activity);
      window.removeEventListener('keydown', activity);
      window.removeEventListener('scroll', activity);
      window.removeEventListener('resize', onResize);
    };
  }, []);

  useEffect(() => () => clearTimeout(hideTimer.current), []);

  const say = useCallback((text: string) => {
    setLine(text);
    setOpen(true);
    clearTimeout(hideTimer.current);
    hideTimer.current = setTimeout(() => setOpen(false), BUBBLE_FOR);
  }, []);

  const onClick = () => {
    const now = performance.now();
    const m = mood.current;
    const c = clicks.current;
    c.n = now - c.at < 2500 ? c.n + 1 : 1;
    c.at = now;
    m.talkUntil = now + 1400;
    if (c.n >= 5) {
      c.n = 0;
      m.danceUntil = now + 2400;
      say(DANCE);
      return;
    }
    m.waveUntil = now + 1400;
    if (now - wokeAt.current < 4000) {
      wokeAt.current = -Infinity;
      say(WAKE);
      return;
    }
    const mode = document.querySelector('[data-robot-mood="lost"]') ? 'lost' : null;
    const page = pageLine(pathname, mode);
    const key = `${pathname}:${mode}`;
    if (page && toldPage.current !== key) {
      toldPage.current = key;
      say(page);
      return;
    }
    lastJoke.current = nextJoke(lastJoke.current);
    say(GENERAL[lastJoke.current]);
  };

  const hide = () => {
    setRobotShown(false);
    document.getElementById('main')?.focus({ preventScroll: true });
  };

  const onReady = useCallback(() => setReady(true), []);
  const onError = useCallback(() => setFailed(true), []);
  const show3d = Boolean(env?.webgl) && !failed;

  return (
    <div className="buddy" data-sleeping={sleeping} data-ready={show3d && ready}>
      <p role="status" className="buddy-bubble" data-open={open}>{open ? line : ''}</p>
      <div ref={holder} className="buddy-stage" aria-hidden="true">
        <RobotPoster />
        {show3d && (
          <div className="buddy-canvas">
            <CanvasBoundary onError={onError}>
              <RobotCanvas active={active} reduced={reduced} look={look} mood={mood} onReady={onReady} />
            </CanvasBoundary>
          </div>
        )}
        <span className="buddy-z"><i>z</i><i>z</i><i>Z</i></span>
      </div>
      <button
        type="button"
        className="buddy-bot"
        aria-label="Byte the robot: tell me a joke"
        onClick={onClick}
        onPointerEnter={() => { mood.current.waveUntil = performance.now() + 1200; }}
      />
      <button type="button" className="buddy-close" aria-label="Hide the robot" onClick={hide}>
        <CloseIcon width={14} height={14} />
      </button>
    </div>
  );
}
