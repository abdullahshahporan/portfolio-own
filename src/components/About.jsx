import { useEffect, useRef, useState } from 'react';
import { animate, motion, useInView, useReducedMotion } from 'framer-motion';
import { usePortfolioData } from '../context/DataContext';
import useTilt from '../hooks/useTilt';
import SceneTitle from './SceneTitle';

// Counts "36+" up from 0 to 36 and keeps the suffix; anything without a leading number is shown as written.
function CountUp({ value }) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: '-40px' });
  const reduce = useReducedMotion();
  const match = String(value).match(/^(\d+)(.*)$/);
  const target = match ? Number(match[1]) : null;
  const [shown, setShown] = useState(reduce || target === null ? target : 0);

  useEffect(() => {
    if (!inView || target === null || reduce) return undefined;
    const controls = animate(0, target, { duration: 1.6, ease: [0.22, 1, 0.36, 1], onUpdate: (latest) => setShown(Math.round(latest)) });
    return () => controls.stop();
  }, [inView, target, reduce]);

  return <span ref={ref}>{target === null ? value : `${shown}${match[2]}`}</span>;
}

const list = { hidden: {}, shown: { transition: { staggerChildren: 0.08 } } };
const item = { hidden: { opacity: 0, x: -20 }, shown: { opacity: 1, x: 0, transition: { duration: 0.55, ease: [0.22, 1, 0.36, 1] } } };

export default function About() {
  const { data } = usePortfolioData();
  const { about, personal } = data;
  const reduce = useReducedMotion();
  const { rotateX, rotateY, handlers } = useTilt(9);
  const inView = { initial: reduce ? false : 'hidden', whileInView: 'shown', viewport: { once: true, margin: '-60px' } };

  return (
    <section id="about" data-formation="4" aria-labelledby="about-title">
      <div className="scene">
        <div className="container-x">
          <div className="scene-copy">
            <SceneTitle id="about-title" text="Built by curiosity." />
            {about.stats?.length > 0 && (
              <dl className="stat-row">
                {about.stats.map((stat) => (
                  <div key={stat.label}><dt>{stat.label}</dt><dd><CountUp value={stat.value} /></dd></div>
                ))}
              </dl>
            )}
          </div>
        </div>
        <p className="scene-tag" aria-hidden="true"><span className="scene-tag-ring" />About</p>
      </div>
      <div className="container-x about-grid section-tight" data-formation="5">
        <motion.figure className="fig about-photo"
          initial={reduce ? false : { opacity: 0, rotateY: -24, x: -40 }}
          whileInView={{ opacity: 1, rotateY: 0, x: 0 }}
          viewport={{ once: true, margin: '-60px' }}
          transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
          style={{ transformPerspective: 1200 }}>
          <motion.div className="fig-frame card3d" {...handlers} style={reduce ? undefined : { rotateX, rotateY, transformPerspective: 1000 }}>
            <img src={personal.avatar} alt={`Portrait of ${personal.name}`} loading="lazy" decoding="async" />
            <span className="card3d-glare" aria-hidden="true" />
          </motion.div>
        </motion.figure>

        <div>
          <motion.p className="about-lead" variants={item} {...inView}>{about.description}</motion.p>
          {about.highlights?.length > 0 && (
            <motion.ul className="plain-list" variants={list} {...inView}>
              {about.highlights.map((highlight) => <motion.li key={highlight} variants={item}>{highlight}</motion.li>)}
            </motion.ul>
          )}
        </div>
      </div>
    </section>
  );
}
