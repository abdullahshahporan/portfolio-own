import { lazy, useRef, useState } from 'react';
import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import { usePortfolioData } from '../context/DataContext';
import { caseStudyFor } from '../data/caseStudies';
import useTilt from '../hooks/useTilt';
import SceneTitle from './SceneTitle';
import RoundLink from './RoundLink';
import SceneMount from './3d/SceneMount';

const WorkStack = lazy(() => import('./3d/WorkStack'));
const flatFigure = (
  <img className="hero-fallback" src="/projects/kuet-portal-landing.webp" width="1920" height="945" loading="lazy"
    alt="Public landing page of the KUET CSE Automation web portal" />
);

const pad = (n) => String(n).padStart(2, '0');
const ease = [0.22, 1, 0.36, 1];
const SPP_KEYWORDS = /\b(purno|dosomik|chinho|kisu_na|shuru|shesh|jodi|nahole|ghurao|barbar|bondho|chaliyejao|ferot|banaw|dekhao|neo|jog|biyog|gun|vag|root|shotto|mittha)\b/;

const copyList = { hidden: {}, shown: { transition: { staggerChildren: 0.08 } } };
const copyItem = { hidden: { opacity: 0, y: 28 }, shown: { opacity: 1, y: 0, transition: { duration: 0.65, ease } } };

function CodePlate({ code }) {
  return (
    <div className="plate">
      <pre className="plate-code"><code>
        {code.split(SPP_KEYWORDS).map((part, i) => (i % 2 ? <span key={i} className="kw">{part}</span> : part))}
      </code></pre>
    </div>
  );
}

function SpecPlate({ rows }) {
  return (
    <div className="plate">
      <dl className="plate-spec">
        {rows.map(([term, detail]) => <div key={term}><dt>{term}</dt><dd>{detail}</dd></div>)}
      </dl>
    </div>
  );
}

function Screenshot({ media, imageY }) {
  const [playing, setPlaying] = useState(false);
  return (
    <>
      <motion.div className="media-layer" style={imageY ? { y: imageY } : undefined}>
        <img src={playing ? media.motion : media.src} width={media.width} height={media.height} alt={media.alt} loading="lazy" decoding="async" />
      </motion.div>
      {media.motion && (
        <button type="button" className="btn btn-secondary btn-small media-toggle" aria-pressed={playing} onClick={() => setPlaying((value) => !value)}>
          {playing ? 'Show still' : 'Play walkthrough'}
        </button>
      )}
    </>
  );
}

function Chapter({ project, study, index, total }) {
  const ref = useRef(null);
  const reduce = useReducedMotion();
  const flipped = index % 2 === 1;
  const { rotateX: tiltX, rotateY: tiltY, handlers } = useTilt(5);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] });

  // The card swings in from an angle as it scrolls up, settles flat, then tips back as it leaves.
  const swingX = useTransform(scrollYProgress, [0, 0.4, 0.72, 1], [28, 0, 0, -12]);
  const swingY = useTransform(scrollYProgress, [0, 0.4], [flipped ? 20 : -20, 0]);
  const rotateX = useTransform([swingX, tiltX], ([a, b]) => a + b);
  const rotateY = useTransform([swingY, tiltY], ([a, b]) => a + b);
  const y = useTransform(scrollYProgress, [0, 0.4], [90, 0]);
  const scale = useTransform(scrollYProgress, [0, 0.4, 0.72, 1], [0.86, 1, 1, 0.94]);
  const opacity = useTransform(scrollYProgress, [0, 0.28], [0.2, 1]);
  const imageY = useTransform(scrollYProgress, [0, 1], ['-4%', '4%']);
  const indexZ = useTransform(scrollYProgress, [0, 0.4], [0, 70]);

  // An image the owner adds in /admin replaces the typographic stand-in.
  const media = study.media || (project.image ? { src: project.image, alt: `Screenshot of ${project.title}`, caption: project.title } : null);
  const caption = media ? media.caption : study.plate.caption;
  const titleId = `chapter-${project.id}`;

  return (
    <article ref={ref} className={`chapter ${flipped ? 'is-flipped' : ''}`} aria-labelledby={titleId}>
      <div className="container-x chapter-grid">
        <motion.div className="chapter-copy" variants={copyList} initial={reduce ? false : 'hidden'} whileInView="shown" viewport={{ once: true, margin: '-80px' }}>
          <motion.p variants={copyItem} className="chapter-count figure-text">{pad(index + 1)} of {pad(total)}</motion.p>
          <motion.h3 variants={copyItem} id={titleId} className="chapter-title">{study.title || project.title}</motion.h3>
          <motion.p variants={copyItem} className="chapter-summary">{study.summary || project.description}</motion.p>
          {study.points && (
            <motion.ul variants={copyList} className="chapter-points">
              {study.points.map((point) => <motion.li variants={copyItem} key={point}>{point}</motion.li>)}
            </motion.ul>
          )}
          <motion.dl variants={copyItem} className="spec">
            <div><dt>Year</dt><dd className="figure-text">{study.year}</dd></div>
            <div><dt>Built with</dt><dd><ul className="chip-row">{study.stack.map((item) => <li key={item} className="chip">{item}</li>)}</ul></dd></div>
          </motion.dl>
          <motion.div variants={copyItem} className="chapter-links">
            {project.github && <a className="btn btn-secondary btn-small" href={project.github} target="_blank" rel="noreferrer">Source code</a>}
            {project.live && <a className="btn btn-primary btn-small" href={project.live} target="_blank" rel="noreferrer">Live site</a>}
          </motion.div>
        </motion.div>

        <figure className="fig chapter-fig">
          <div className="stage3d">
            <motion.div className="card3d" {...handlers}
              style={reduce ? undefined : { rotateX, rotateY, y, scale, opacity, transformPerspective: 1400 }}>
              <div className={`fig-frame ${media ? 'is-media' : 'is-plate'}`}>
                {media && <Screenshot media={media} imageY={reduce ? null : imageY} />}
                {!media && study.plate.kind === 'code' && <CodePlate code={study.plate.code} />}
                {!media && study.plate.kind === 'spec' && <SpecPlate rows={study.plate.rows} />}
                <span className="card3d-glare" aria-hidden="true" />
              </div>
              <motion.span className="card3d-index figure-text" aria-hidden="true" style={reduce ? undefined : { z: indexZ }}>{pad(index + 1)}</motion.span>
            </motion.div>
            <div className="card3d-shadow" aria-hidden="true" />
          </div>
          <figcaption><span className="fig-no">Fig. {index + 2}</span><span>{caption}</span></figcaption>
        </figure>
      </div>
    </article>
  );
}

function ProjectCard({ project, study, index }) {
  const reduce = useReducedMotion();
  const { rotateX, rotateY, handlers } = useTilt(10);
  const title = study?.title || project.title;

  return (
    <motion.li
      className="pcard-wrap"
      initial={reduce ? false : { opacity: 0, y: 70, rotateX: 32, scale: 0.94 }}
      whileInView={{ opacity: 1, y: 0, rotateX: 0, scale: 1 }}
      viewport={{ once: true, margin: '-60px' }}
      transition={{ duration: 0.75, delay: (index % 3) * 0.09, ease }}
      style={{ transformPerspective: 1200 }}
    >
      <motion.article className="pcard" {...handlers} style={reduce ? undefined : { rotateX, rotateY, transformPerspective: 1000 }}>
        <span className="pcard-glow" aria-hidden="true" />
        <div className="pcard-top">
          <span className="figure-text">{study?.year || ''}</span>
          <span className="figure-text pcard-no" aria-hidden="true">{pad(index + 1)}</span>
        </div>
        <h4 className="pcard-title">{title}</h4>
        <p className="pcard-desc">{study?.summary || project.description}</p>
        <ul className="chip-row pcard-stack">
          {(study?.stack || project.tags || []).map((item) => <li key={item} className="chip">{item}</li>)}
        </ul>
        <div className="pcard-links">
          {project.github && <a className="text-link" href={project.github} target="_blank" rel="noreferrer">Source code<span className="sr-only-x"> of {title}</span></a>}
          {project.live && <a className="text-link" href={project.live} target="_blank" rel="noreferrer">Live site<span className="sr-only-x"> of {title}</span></a>}
        </div>
      </motion.article>
    </motion.li>
  );
}

function ProjectGrid({ projects }) {
  const rows = projects
    .map((project) => ({ project, study: caseStudyFor(project) }))
    .sort((a, b) => (b.study?.year || '0').localeCompare(a.study?.year || '0'));

  return (
    <div className="project-index">
      <div className="container-x">
        <SceneTitle as="h3" className="scene-title-sm" text="All projects." />
        <p>Every repository on this page, newest first.</p>
        <ul className="pcard-grid">
          {rows.map(({ project, study }, index) => <ProjectCard key={project.id} project={project} study={study} index={index} />)}
        </ul>
      </div>
    </div>
  );
}

export default function Projects() {
  const { data } = usePortfolioData();
  const reel = data.projects
    .map((project) => ({ project, study: caseStudyFor(project) }))
    .filter(({ study }) => study?.reel)
    .sort((a, b) => a.study.reel - b.study.reel);

  return (
    <section id="projects" className="work" data-formation="2" aria-labelledby="work-title">
      <div className="scene scene-intro">
        <div className="container-x hero-grid">
          <div className="scene-copy">
            <SceneTitle id="work-title" text="From repo to running system." />
            <p className="scene-lede">{['No', 'One', 'Two', 'Three', 'Four', 'Five', 'Six'][reel.length] || reel.length} systems, documented from their repositories: what they do and how they are built.</p>
            {data.social.github && (
              <div className="hero-actions">
                <RoundLink href={data.social.github} external label="Source" ring="read the source code / read the source code / " />
              </div>
            )}
          </div>
          <figure className="fig hero-fig">
            <div className="hero-stage">
              <SceneMount scene={WorkStack} fallback={flatFigure} />
            </div>
            <figcaption>
              <span className="fig-no">Fig. 1</span>
              <span>Real screens from the KUET CSE Automation portal, the S++ compiler and the mobile app.</span>
            </figcaption>
          </figure>
        </div>
        <p className="scene-tag" aria-hidden="true"><span className="scene-tag-ring" />Selected work</p>
      </div>
      {reel.map(({ project, study }, index) => (
        <Chapter key={project.id} project={project} study={study} index={index} total={reel.length} />
      ))}
      <ProjectGrid projects={data.projects} />
    </section>
  );
}
