import { motion, useReducedMotion } from 'framer-motion';
import { usePortfolioData } from '../context/DataContext';
import SceneTitle from './SceneTitle';

const ease = [0.22, 1, 0.36, 1];
const list = { hidden: {}, shown: { transition: { staggerChildren: 0.035 } } };
const chip = { hidden: { opacity: 0, y: 18, rotateX: -75 }, shown: { opacity: 1, y: 0, rotateX: 0, transition: { duration: 0.5, ease } } };
const row = { hidden: { opacity: 0, y: 24 }, shown: { opacity: 1, y: 0, transition: { duration: 0.6, ease } } };

export default function Skills() {
  const { data } = usePortfolioData();
  const { skills, services } = data;
  const reduce = useReducedMotion();
  const inView = { initial: reduce ? false : 'hidden', whileInView: 'shown', viewport: { once: true, margin: '-60px' } };

  return (
    <section id="skills" className="toolkit" data-formation="3" aria-labelledby="skills-title">
      <div className="scene scene-graph">
        <div className="container-x">
          <div className="scene-copy">
            <SceneTitle id="skills-title" text="Every tool, connected." />
            <p className="scene-lede">Each glowing node is a tool from the repositories above. Each dotted line joins two tools that shipped in the same project.</p>
          </div>
        </div>
        <p className="scene-tag" aria-hidden="true"><span className="scene-tag-ring" />Toolkit</p>
      </div>

      <div className="container-x toolkit-panel">
        <div className="toolkit-grid">
          {skills.map((group) => (
            <div key={group.category}>
              <h3>{group.category}</h3>
              <motion.ul className="tool-list" variants={list} {...inView} style={{ perspective: 600 }}>
                {group.items.map((tool) => <motion.li key={tool.name} variants={chip}>{tool.name}</motion.li>)}
              </motion.ul>
            </div>
          ))}
        </div>

        {services?.length > 0 && (
          <motion.dl className="areas" variants={list} {...inView}>
            {services.map((service) => (
              <motion.div key={service.id} variants={row}><dt>{service.title}</dt><dd>{service.description}</dd></motion.div>
            ))}
          </motion.dl>
        )}
      </div>
    </section>
  );
}
