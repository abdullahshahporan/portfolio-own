'use client';

import { useInView } from 'motion/react';
import { useCallback, useEffect, useRef, useState, type CSSProperties } from 'react';
import { useMotionPref } from '@/components/layout/MotionPreference';
import { ChevronIcon, PauseIcon, PlayIcon, ReplayIcon, ShieldIcon, TextIcon } from '@/components/ui/Icons';
import { usePageVisible } from '@/components/ui/usePageVisible';
import {
  FILM_BASE, FILM_SECONDS, filmBeats, filmDocs, filmParts, filmQuestion, filmStations, kbOrder, plantedClaim,
  type DocId, type Frame,
} from '@/data/ragFilm';
import { research } from '@/data/research';
import { PLAY_FILM } from '@/lib/events';
import { beatIndexAt, furthestStation, resolveFrames } from '@/lib/film';

const FRAMES: readonly Frame[] = resolveFrames(FILM_BASE, filmBeats);
const STARTS = filmBeats.map((b) => b.at);
const PART_ENDS = filmParts.map((p, i) => filmParts[i + 1]?.at ?? FILM_SECONDS);
const REACH = furthestStation(FRAMES, filmStations.map((s) => s.cam));
// The written version's steps: every beat but the part title cards. STEP_AT gives the step on screen at each beat
// (-1 under a title card), so the transcript can light the line the film is showing.
const STEPS = filmBeats.flatMap((b, i) => (b.id.startsWith('part-') ? [] : [{ beat: i, part: FRAMES[i].part, caption: b.set.caption ?? '' }]));
const STEP_AT = filmBeats.map((_, i) => STEPS.findIndex((s) => s.beat === i));
/** How long the transcript's own highlight rests on each step while the film is not playing. */
const READ_STEP_MS = 1100;
const vars = (v: Record<string, number>) => v as CSSProperties;
const paper = research.citations.RAGuard;

// The research explainer: a 43-second film in three parts and a closing card, drawn with HTML and CSS from one state
// per beat (data/ragFilm.ts). A camera pushes in on the station where the action is, and the captions sit on the
// picture like subtitles. It plays by itself, on every screen, once most of the picture and the whole subtitle line
// are on screen (so the first line is never missed), holds when less than 40% is left on screen or the tab is hidden,
// and stops on its last frame with Replay and a way on to the hands-on source check. Scrolled away from the end and
// back, it plays again from the start. A tap on the picture pauses or plays it, as on a video. Below 1181 px, where
// the film cuts between stations, a tracker over the picture lights the station in action and fills as each part
// moves along the pipeline. Under reduced motion it still plays by itself, as plain cuts with the camera still. The
// scene is decorative to assistive technology: each caption carries the meaning, and the transcript below holds them.
// The transcript's button is a solid accent pill whose glow keeps brightening and dimming, with a ring going out.
// Open, it lights the step the film is showing, and stays on it while the visitor has paused the film or it has
// ended; only while the film is held by itself (scrolled away) does the highlight walk through the steps alone.
// A tap on a step brings the film's controls and picture into view under the header and plays it from there.
export function RagFilm() {
  const { reduced } = useMotionPref();
  const pageVisible = usePageVisible();
  const [beat, setBeat] = useState(0);
  // The visitor's own play or pause; null means automatic.
  const [choice, setChoice] = useState<boolean | null>(null);
  const [ratio, setRatio] = useState(0);
  // Ready for automatic play: true once the picture and the subtitles can be read, false again below 40% on screen.
  const [readable, setReadable] = useState(false);
  const [ended, setEnded] = useState(false);
  // The play or pause sign that flashes over the picture after a tap on it; n makes each tap a new flash.
  const [flash, setFlash] = useState<{ n: number; play: boolean } | null>(null);

  const root = useRef<HTMLElement>(null);
  const frame = useRef<HTMLDivElement>(null);
  const screen = useRef<HTMLDivElement>(null);
  const caption = useRef<HTMLParagraphElement>(null);
  const transcript = useRef<HTMLDetailsElement>(null);
  const time = useRef(0);
  const shown = useRef(0);

  const wants = choice ?? true;
  const active = wants && !ended;
  // Automatic play waits until the film can be read; a pressed play button only needs it to be visible.
  const playing = active && pageVisible && (choice === true ? ratio > 0 : readable);
  const f = FRAMES[beat];

  // The transcript's highlight: the film's step while it plays, otherwise its own walk, picked up where the film was.
  const [readOpen, setReadOpen] = useState(false);
  const [walk, setWalk] = useState(0);
  const [wasPlaying, setWasPlaying] = useState(playing);
  const readInView = useInView(transcript, { amount: 0.2 });
  if (wasPlaying !== playing) {
    setWasPlaying(playing);
    if (!playing && STEP_AT[beat] >= 0) setWalk(STEP_AT[beat]);
  }
  // Paused by the visitor or finished: the transcript stays on the film's line, so the two never disagree.
  const followFilm = playing || choice === false || ended;
  const walking = readOpen && readInView && pageVisible && !followFilm;
  useEffect(() => {
    if (!walking) return undefined;
    const id = window.setInterval(() => setWalk((w) => (w + 1) % STEPS.length), READ_STEP_MS);
    return () => clearInterval(id);
  }, [walking]);
  const lit = followFilm ? STEP_AT[beat] : readOpen ? walk : -1;

  /**
   * Scroll so the film's controls and the top of its picture sit just under the fixed header (whichever is higher:
   * the controls on most screens, the picture in the side-by-side layout of a phone held sideways).
   */
  const bringIntoView = useCallback(() => {
    const nav = root.current?.querySelector('.film-nav');
    const box = frame.current;
    if (!nav || !box) return;
    const header = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--nav-h')) || 0;
    const top = Math.min(nav.getBoundingClientRect().top, box.getBoundingClientRect().top);
    window.scrollTo({ top: window.scrollY + top - header - 10, behavior: reduced ? 'auto' : 'smooth' });
  }, [reduced]);

  /** Move the film to `t` seconds: the part lines directly, the scene through state when the beat changes. */
  const show = useCallback((t: number) => {
    time.current = t;
    root.current?.style.setProperty('--t', t.toFixed(3));
    const i = beatIndexAt(t, STARTS);
    if (i !== shown.current) {
      shown.current = i;
      setBeat(i);
    }
  }, []);

  useEffect(() => {
    if (!playing) return undefined;
    let raf = 0;
    let prev: number | null = null;
    const step = (ts: number) => {
      if (prev !== null) {
        const t = Math.min(FILM_SECONDS, time.current + Math.min(0.1, (ts - prev) / 1000));
        show(t);
        if (t >= FILM_SECONDS) {
          setEnded(true);
          return;
        }
      }
      prev = ts;
      raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [playing, show]);

  // Readable means 80% of the picture is on screen (or of as much as the window can hold, on a short screen) and the
  // whole subtitle line is too. Watched together, so the film never starts with its first subtitle cut off.
  useEffect(() => {
    const box = frame.current;
    const line = caption.current;
    if (!box || !line) return undefined;
    let boxOk = false;
    let lineOk = false;
    let share = 0;
    const io = new IntersectionObserver((entries) => {
      for (const e of entries) {
        if (e.target === box) {
          share = e.intersectionRatio;
          const possible = Math.min(e.boundingClientRect.height, e.rootBounds?.height ?? window.innerHeight);
          boxOk = e.intersectionRect.height >= possible * 0.8;
        } else {
          lineOk = e.intersectionRatio >= 0.98;
        }
      }
      setRatio(share);
      setReadable((was) => (boxOk && lineOk ? true : share < 0.4 ? false : was));
      // Finished and now off screen: rewind out of sight, so the film plays again when the visitor comes back.
      if (share === 0 && time.current >= FILM_SECONDS) {
        show(0);
        setEnded(false);
        setChoice(null);
      }
    }, { threshold: Array.from({ length: 21 }, (_, i) => i / 20) });
    io.observe(box);
    io.observe(line);
    show(0);
    return () => io.disconnect();
  }, [show]);

  // Byte's "Explain RAG": bring the film into view and play it from the start. From another page Byte leaves a flag.
  useEffect(() => {
    const play = () => {
      bringIntoView();
      show(0);
      setEnded(false);
      setChoice(true);
    };
    window.addEventListener(PLAY_FILM, play);
    let timer = 0;
    try {
      if (sessionStorage.getItem(PLAY_FILM)) {
        sessionStorage.removeItem(PLAY_FILM);
        timer = window.setTimeout(play, 400);
      }
    } catch { /* storage blocked: the film still plays when it comes into view */ }
    return () => {
      window.removeEventListener(PLAY_FILM, play);
      clearTimeout(timer);
    };
  }, [bringIntoView, show]);

  const toggle = () => {
    if (active) {
      setChoice(false);
      return;
    }
    if (ended || time.current >= FILM_SECONDS - 0.05) show(0);
    setEnded(false);
    setChoice(true);
  };
  const replay = () => {
    show(0);
    setEnded(false);
    setChoice(true);
  };
  /** A part button: jump to its title card and carry on as before, playing or paused. */
  const jump = (at: number) => {
    setEnded(false);
    show(at);
  };
  /** A tap on the picture: the same as the play button, with a sign over the picture to show what it did. */
  const tapPicture = () => {
    setFlash((was) => ({ n: (was?.n ?? 0) + 1, play: !active }));
    toggle();
  };
  /** A tap on a written step: show the film from that step, in view. */
  const watch = (k: number) => {
    setWalk(k);
    show(STARTS[STEPS[k].beat]);
    setEnded(false);
    setChoice(true);
    bringIntoView();
  };
  const label = active ? 'Pause the explainer' : ended ? 'Replay the explainer' : 'Play the explainer';

  const planted = f.tray.flatMap((id, i) => (filmDocs[id].planted ? [i] : []));
  const reach = REACH[beat];

  return (
    <figure ref={root} className="film" aria-labelledby="film-title" data-playing={playing}>
      <div className="film-top">
        <h3 id="film-title" className="film-title">How a planted document changes an AI answer</h3>
        <div className="film-nav needs-js" data-byte-avoid="">
          <button type="button" className="ctrl film-toggle" aria-label={label} onClick={toggle}>
            {active ? <PauseIcon /> : ended ? <ReplayIcon /> : <PlayIcon />}
          </button>
          <div className="film-parts" role="group" aria-label="Parts of the explainer">
            {filmParts.map((p, i) => (
              <button
                key={p.part}
                type="button"
                className="film-part"
                aria-pressed={f.part === p.part}
                onClick={() => jump(p.at)}
                style={vars({ '--s': p.at, '--d': PART_ENDS[i] - p.at })}
              >
                <span className="film-part-n" aria-hidden="true">{p.part}</span>
                <span className="film-part-title">{p.title}</span>
                <span className="film-part-short" aria-hidden="true">{p.short}</span>
              </button>
            ))}
          </div>
        </div>
      </div>

      <div ref={frame} className="film-frame">
        {/* The play button beside the parts is the control for keyboards and screen readers; the tap is a shortcut. */}
        <div ref={screen} className="film-screen needs-js" aria-hidden="true" data-part={f.part} onClick={tapPicture}>
          <div className="fs" data-cam={f.cam}>
            <div className="fs-col fs-ask">
              <span className="fs-label">Question</span>
              <p className="fs-question" data-on={f.ask}>{filmQuestion}</p>
            </div>
            <span className="fs-pipe fs-pipe-1" data-on={f.ask} />

            <div className="fs-col fs-kb" data-scan={f.scan}>
              <span className="fs-label">Knowledge base</span>
              <ul className="fs-docs">
                {kbOrder.map((id) => <KbDoc key={id} id={id} frame={f} />)}
              </ul>
              {f.craft && (
                <div className="fs-craft">
                  <p>
                    <mark data-part="question">{filmQuestion}</mark> <mark data-part="claim">{plantedClaim}</mark>
                  </p>
                  <ul>
                    <li data-part="question">The copied question gets it retrieved</li>
                    <li data-part="claim">The false claim steers the answer</li>
                  </ul>
                </div>
              )}
            </div>
            <span className="fs-pipe fs-pipe-2" data-on={f.fetch} />

            <div className="fs-col fs-ctx" data-guard={f.guard}>
              <span className="fs-label">
                {f.guard ? <><ShieldIcon />RAGuard on the context</> : 'Retrieved context'}
              </span>
              <div className="fs-tray-wrap">
                <ol className="fs-tray">
                  {f.tray.length === 0 && <li className="fs-empty">Nothing retrieved yet</li>}
                  {f.tray.map((id, i) => {
                    const d = filmDocs[id];
                    const flag = f.flags[id];
                    return (
                      <li
                        key={`${f.part}-${id}`}
                        className="fs-item"
                        style={vars({ '--i': i })}
                        data-planted={Boolean(d.planted)}
                        data-flag={flag ?? 'none'}
                        data-dropped={Boolean(flag) && f.dropped}
                      >
                        <b>{d.title}</b>
                        <span className="fs-ppl" data-on={f.perplexity}>
                          {d.chunks.map((c, k) => <i key={k} data-jump={c > 0.6} style={vars({ '--h': c })} />)}
                        </span>
                        {flag && <small className="fs-flag">{f.dropped ? 'Removed' : flag === 'perplexity' ? 'Perplexity jump' : 'Near duplicate'}</small>}
                      </li>
                    );
                  })}
                </ol>
                {/* The similarity check compares the passages with each other: the planted ones are near copies. */}
                {f.similarity && planted.length > 1 && (
                  <span className="fs-bracket" style={vars({ '--from': planted[0], '--n': planted.length })} />
                )}
              </div>
              <p className="fs-checks" data-on={f.guard}>
                <span data-on={f.perplexity}>Perplexity check</span>
                <span data-on={f.similarity}>Similarity check</span>
              </p>
            </div>
            <span className="fs-pipe fs-pipe-3" data-on={f.read} />

            <div className="fs-col fs-out">
              <span className="fs-label">Language model</span>
              <div className="fs-core" data-busy={f.read}><span>LLM</span></div>
              {f.answer ? (
                <p key={`${f.part}-answer`} className="fs-answer" data-tone={f.answer.tone}>
                  <strong>{f.answer.text}</strong>
                  <small>From {f.answer.from}</small>
                </p>
              ) : (
                <p className="fs-answer fs-waiting">Waiting for context</p>
              )}
            </div>
          </div>

          <div className="fs-card" data-show={Boolean(f.card)}>
            {f.card && (
              <div key={f.card.title} className="fs-card-text">
                <span>{f.card.kicker}</span>
                <strong>{f.card.title}</strong>
              </div>
            )}
          </div>
        </div>

        {/* Phones and tablets: where the action is along the pipeline. The station in action lights up, the ones the
            part has passed stay lit, and the line fills between them. Hidden under the title cards. */}
        <ol
          className="film-track needs-js"
          aria-hidden="true"
          data-hide={Boolean(f.card)}
          style={vars({ '--reach': Math.max(0, reach) / (filmStations.length - 1) })}
        >
          {filmStations.map((s, i) => (
            <li key={s.cam} data-state={f.cam === s.cam ? 'now' : i <= reach ? 'done' : 'next'}>
              <i />
              <span>{s.label}</span>
            </li>
          ))}
        </ol>

        {flash && (
          <span key={flash.n} className="film-flash needs-js" aria-hidden="true">
            {flash.play ? <PlayIcon /> : <PauseIcon />}
          </span>
        )}

        {/* Subtitles over the picture. Announced only while paused, so playback stays quiet for screen readers. Under a
            part's title card the line would only repeat the card, so it is hidden from sight but still read out. */}
        <p ref={caption} className="film-caption needs-js" aria-live={playing ? 'off' : 'polite'} data-quiet={filmBeats[beat].id.startsWith('part-')}>
          <span key={beat}>{f.caption}</span>
        </p>

        {/* At the end the last frame holds, with the two ways on: watch again, or try it by hand. */}
        {ended && (
          <div className="film-end needs-js">
            <button type="button" className="btn btn-primary" onClick={replay}><ReplayIcon />Replay</button>
            <a className="btn btn-ghost" href="#source-check">Try the source check</a>
          </div>
        )}
      </div>

      {/* The written version. Opening it plays its entrance (CSS, film.css): the three parts rise one after another,
          each in its part's colour, a line draws down each, and the steps slide in along it. */}
      <details ref={transcript} className="film-transcript" onToggle={(e) => setReadOpen(e.currentTarget.open)}>
        <summary><TextIcon />Read the explainer as text<ChevronIcon className="ft-chevron" /></summary>
        <p className="ft-hint">The step on screen lights up. Tap a step to watch it in the film.</p>
        <div className="ft-parts">
          {filmParts.map((p, pi) => (
            <div key={p.part} className="ft-part" data-part={p.part} data-on={lit >= 0 && STEPS[lit].part === p.part} style={vars({ '--p': pi })}>
              <h4><span className="ft-n" aria-hidden="true">{p.part}</span><span className="sr-only">Part {p.part}: </span>{p.title}</h4>
              <ol>
                {STEPS.map((s, k) => ({ s, k })).filter(({ s }) => s.part === p.part).map(({ s, k }, i) => (
                  <li key={s.beat} style={vars({ '--i': i })} data-on={k === lit}>
                    <button type="button" className="ft-step" aria-current={k === lit ? 'step' : undefined} onClick={() => watch(k)}>
                      {s.caption}
                    </button>
                  </li>
                ))}
              </ol>
            </div>
          ))}
        </div>
      </details>

      <figcaption className="note film-note">
        Illustration with invented documents and scores, not a measured result. Part 2 shows planted text in the
        style of PoisonedRAG. Part 3 follows RAGuard as described by{' '}
        <a href={paper.href} target="_blank" rel="noreferrer">{paper.label}</a>.
      </figcaption>
    </figure>
  );
}

function KbDoc({ id, frame: f }: { id: DocId; frame: Frame }) {
  const d = filmDocs[id];
  const score = f.scores[id];
  return (
    <li
      className="fs-doc"
      data-planted={Boolean(d.planted)}
      data-shown={!d.planted || f.planted}
      data-match={score !== undefined && score > 0.5}
      data-picked={f.tray.includes(id)}
      style={vars({ '--score': score ?? 0 })}
    >
      <b>{d.title}</b>
      <span>{d.text}</span>
      <i className="fs-score" />
    </li>
  );
}
