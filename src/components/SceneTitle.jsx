import { useEffect, useRef, useState } from 'react';
import { useReducedMotion } from 'framer-motion';

const GLYPHS = '01{}[]<>/#=+*_';

// Display headline that decodes from code glyphs the first time it is seen,
// and turns into a hollow outline whenever its scene is away from the viewport centre.
export default function SceneTitle({ as: Tag = 'h2', text, id, className = '' }) {
  const ref = useRef(null);
  const reduce = useReducedMotion();
  const [shown, setShown] = useState(text);
  const [ghost, setGhost] = useState(true);
  const decoded = useRef(false);

  useEffect(() => {
    const node = ref.current;
    if (!node) return undefined;
    let frame = 0;
    const decode = () => {
      const start = performance.now();
      const tick = (now) => {
        const progress = Math.min(1, (now - start) / 900);
        const solved = Math.floor(progress * text.length);
        setShown(text.split('').map((ch, i) => (i < solved || ch === ' ' ? ch : GLYPHS[Math.floor(Math.random() * GLYPHS.length)])).join(''));
        if (progress < 1) frame = requestAnimationFrame(tick);
      };
      frame = requestAnimationFrame(tick);
    };
    const observer = new IntersectionObserver(([entry]) => {
      setGhost(!entry.isIntersecting);
      if (entry.isIntersecting && !decoded.current) {
        decoded.current = true;
        if (!reduce) decode();
      }
    }, { rootMargin: '-22% 0px -22% 0px' });
    observer.observe(node);
    return () => { observer.disconnect(); cancelAnimationFrame(frame); };
  }, [text, reduce]);

  return (
    <Tag ref={ref} id={id} className={`scene-title ${ghost ? 'is-ghost' : ''} ${className}`} aria-label={text}>
      <span aria-hidden="true">{shown}</span>
    </Tag>
  );
}
