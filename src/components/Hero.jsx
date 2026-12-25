import { motion, useReducedMotion } from 'framer-motion';
import { usePortfolioData } from '../context/DataContext';
import SceneTitle from './SceneTitle';
import RoundLink from './RoundLink';

export default function Hero() {
  const { data } = usePortfolioData();
  const { personal, social } = data;
  const reduce = useReducedMotion();
  const school = personal.university?.match(/\(([^)]+)\)/)?.[1] || personal.university;
  const hasResume = personal.resume && personal.resume !== '#';
  const rise = (delay) => (reduce ? {} : {
    initial: { opacity: 0, y: 24 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.8, delay, ease: [0.22, 1, 0.36, 1] },
  });

  return (
    <section id="home" className="scene hero" data-formation="0" aria-labelledby="hero-title">
      <div className="container-x">
        <div className="scene-copy">
          <SceneTitle as="h1" id="hero-title" text="Software, engineered." />
          <motion.p className="scene-lede" {...rise(0.3)}>
            {personal.name}, CSE student at {school}, building systems, apps and compilers.
          </motion.p>
          <motion.div className="hero-actions" {...rise(0.45)}>
            <a href="#projects" className="btn btn-primary">See the work</a>
            {hasResume && <a href={personal.resume} className="btn btn-secondary" target="_blank" rel="noreferrer">Download résumé</a>}
            {social.github && <RoundLink href={social.github} external label="GitHub" ring="all repositories on github / all repositories on github / " />}
          </motion.div>
        </div>
      </div>
      <p className="scene-tag" aria-hidden="true"><span className="scene-tag-ring" />Scroll</p>
    </section>
  );
}
