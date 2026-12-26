'use client';

import { useRef, type ReactNode } from 'react';
import { gsap, MOTION_OK, SplitText, useGSAP } from '@/lib/gsap';

/**
 * Calls `play` now and each time the story comes back round to its intro (the intro's data-away turns "false").
 * Returns the cleanup.
 */
function onIntroShown(el: HTMLElement, play: () => void) {
  play();
  const intro = el.closest('.intro');
  if (!intro) return () => {};
  let was = intro.getAttribute('data-away');
  const watch = new MutationObserver(() => {
    const now = intro.getAttribute('data-away');
    if (now === 'false' && was !== 'false') play();
    was = now;
  });
  watch.observe(intro, { attributes: true, attributeFilter: ['data-away'] });
  return () => watch.disconnect();
}

/**
 * The page's h1, set letter by letter with GSAP SplitText: the letters rise and tip upright one after another, the
 * surname a beat later. SplitText labels the heading with its full text and hides the single letters from screen
 * readers. Server-rendered as plain text, so it reads normally without JavaScript or under reduced motion.
 */
export function KineticName({ id, className, children }: { id: string; className: string; children: ReactNode }) {
  const h1 = useRef<HTMLHeadingElement>(null);

  useGSAP(() => {
    const el = h1.current;
    if (!el) return;
    const mm = gsap.matchMedia();
    mm.add(MOTION_OK, () => {
      let tween: gsap.core.Tween | null = null;
      const split = SplitText.create(el, {
        type: 'words,chars',
        tag: 'span',
        aria: 'auto',
        charsClass: 'kn-char',
        wordsClass: 'kn-word',
        autoSplit: true,
        onSplit(self) {
          tween?.kill();
          tween = gsap.from(self.chars, {
            yPercent: 115, rotationX: -70, opacity: 0, transformOrigin: '50% 100%', transformPerspective: 600,
            duration: 1, ease: 'expo.out', stagger: { each: 0.035 }, delay: 0.15,
          });
          return tween;
        },
      });
      const stop = onIntroShown(el, () => tween?.restart(true));
      return () => {
        stop();
        tween?.kill();
        split.revert();
      };
    });
    return () => mm.revert();
  }, { scope: h1 });

  return <h1 ref={h1} id={id} className={className}>{children}</h1>;
}

/**
 * A short line that decodes itself: random capitals settle into the real text from left to right (GSAP's
 * ScrambleText). The moving copy is hidden from screen readers, which read the plain text beside it.
 */
export function ScrambleLine({ text }: { text: string }) {
  const line = useRef<HTMLSpanElement>(null);

  useGSAP(() => {
    const el = line.current;
    if (!el) return;
    const mm = gsap.matchMedia();
    mm.add(MOTION_OK, () => {
      let tween: gsap.core.Tween | null = null;
      const stop = onIntroShown(el, () => {
        tween?.kill();
        tween = gsap.to(el, {
          duration: 1.3, delay: 0.1, ease: 'none',
          scrambleText: { text, chars: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ/0123456789', revealDelay: 0.25, speed: 0.6 },
        });
      });
      return () => {
        stop();
        tween?.kill();
        el.textContent = text;
      };
    });
    return () => mm.revert();
  }, { scope: line, dependencies: [text] });

  return (
    <>
      <span ref={line} className="scramble" aria-hidden="true">{text}</span>
      <span className="sr-only">{text}</span>
    </>
  );
}
