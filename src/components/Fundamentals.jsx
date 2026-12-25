import { usePortfolioData } from '../context/DataContext';
import SceneTitle from './SceneTitle';
import RoundLink from './RoundLink';

// Helix scene: the degree, and the coursework line straight from the education data.
export default function Fundamentals() {
  const { data } = usePortfolioData();
  const study = data.education?.[0];
  if (!study) return null;
  const coursework = (study.achievements || []).find((line) => /fundamental|algorithm|data structure/i.test(line));

  return (
    <section id="fundamentals" className="scene" data-formation="1" aria-labelledby="fundamentals-title">
      <div className="container-x">
        <div className="scene-copy">
          <SceneTitle id="fundamentals-title" text="First, solid fundamentals." />
          <p className="scene-lede">{coursework || study.description}</p>
          <p className="scene-meta">{study.degree}, {study.institution}, <span className="figure-text">{study.duration}</span></p>
          <div className="hero-actions">
            <RoundLink href="#education" label="Path" ring="education and experience / education and experience / " />
          </div>
        </div>
      </div>
      <p className="scene-tag" aria-hidden="true"><span className="scene-tag-ring" />Fundamentals</p>
    </section>
  );
}
