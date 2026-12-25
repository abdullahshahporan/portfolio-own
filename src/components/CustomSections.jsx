import { usePortfolioData } from '../context/DataContext';
import SceneTitle from './SceneTitle';

function CustomSection({ section }) {
  const titleId = `section-${section.id}-title`;
  return (
    <section id={`section-${section.id}`} className="section" data-formation="6" aria-labelledby={titleId}>
      <div className="container-x">
        <div className="section-head">
          <SceneTitle id={titleId} text={section.title} />
          {section.description && <p className="section-lede">{section.description}</p>}
        </div>
        {section.items?.length > 0 && (
          <ul className="custom-items">
            {section.items.map((item, index) => (
              <li key={item.id || index}>
                <h3>{item.title}</h3>
                {item.description && <p>{item.description}</p>}
                {item.link && <a className="text-link" href={item.link} target="_blank" rel="noreferrer">Read more<span className="sr-only-x"> about {item.title}</span></a>}
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}

export default function CustomSections() {
  const { data } = usePortfolioData();
  return (data.customSections || [])
    .filter((section) => section.enabled !== false)
    .map((section) => <CustomSection key={section.id} section={section} />);
}
