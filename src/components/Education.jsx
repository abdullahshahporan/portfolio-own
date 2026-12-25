import { motion, useReducedMotion } from 'framer-motion';
import { usePortfolioData } from '../context/DataContext';
import SceneTitle from './SceneTitle';

const list = { hidden: {}, shown: { transition: { staggerChildren: 0.1 } } };
const entry = { hidden: { opacity: 0, x: -32, rotateY: 12 }, shown: { opacity: 1, x: 0, rotateY: 0, transition: { duration: 0.65, ease: [0.22, 1, 0.36, 1] } } };

function Entries({ items, titleOf, placeOf }) {
  const reduce = useReducedMotion();
  return (
    <motion.ol className="entries" variants={list} initial={reduce ? false : 'hidden'} whileInView="shown" viewport={{ once: true, margin: '-60px' }}>
      {items.map((item) => {
        const details = item.achievements || item.responsibilities || [];
        return (
          <motion.li key={item.id} className="entry" variants={entry} style={{ transformPerspective: 900 }}>
            <span className="entry-when figure-text">{item.duration}</span>
            <h4>{titleOf(item)}</h4>
            <p className="entry-where">{placeOf(item)}</p>
            {item.description && <p className="entry-desc">{item.description}</p>}
            {details.length > 0 && (
              <details>
                <summary>Details</summary>
                <ul className="plain-list">{details.map((detail) => <li key={detail}>{detail}</li>)}</ul>
              </details>
            )}
          </motion.li>
        );
      })}
    </motion.ol>
  );
}

export default function Education() {
  const { data } = usePortfolioData();

  return (
    <section id="education" className="section" data-formation="6" aria-labelledby="education-title">
      <div className="container-x">
        <div className="section-head">
          <SceneTitle id="education-title" text="Education and experience." />
        </div>
        <div className="timeline-cols">
          <div>
            <h3>Education</h3>
            <Entries items={data.education} titleOf={(item) => item.degree} placeOf={(item) => item.institution} />
          </div>
          <div>
            <h3>Experience and leadership</h3>
            <Entries items={data.experience} titleOf={(item) => item.role} placeOf={(item) => item.company} />
          </div>
        </div>
      </div>
    </section>
  );
}
