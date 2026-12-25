import { usePortfolioData } from '../context/DataContext';

export default function Footer() {
  const { data } = usePortfolioData();

  return (
    <footer className="site-footer">
      <div className="container-x">
        <p>© {new Date().getFullYear()} {data.personal.name}</p>
        <p>Project details come from each repository on GitHub. <a className="text-link" href="#home">Back to top</a></p>
      </div>
    </footer>
  );
}
