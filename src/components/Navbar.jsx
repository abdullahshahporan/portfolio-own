import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { HiMenuAlt3, HiX } from 'react-icons/hi';
import { usePortfolioData } from '../context/DataContext';

const baseLinks = [
  { name: 'Work', href: '#projects' },
  { name: 'Toolkit', href: '#skills' },
  { name: 'About', href: '#about' },
  { name: 'Experience', href: '#education' },
];

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [active, setActive] = useState('home');
  const location = useLocation();
  const { data } = usePortfolioData();
  const isAdmin = location.pathname.startsWith('/admin');

  const links = useMemo(() => [
    ...baseLinks,
    ...(data.customSections || []).filter((item) => item.enabled).map((item) => ({ name: item.title, href: `#section-${item.id}` })),
    { name: 'Contact', href: '#contact' },
  ], [data.customSections]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (isAdmin) return undefined;
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => entry.isIntersecting && setActive(entry.target.id));
    }, { rootMargin: '-42% 0px -52% 0px' });
    ['home', ...links.map((item) => item.href.slice(1))].forEach((id) => {
      const node = document.getElementById(id);
      if (node) observer.observe(node);
    });
    return () => observer.disconnect();
  }, [isAdmin, links]);

  useEffect(() => {
    if (!open) return undefined;
    const closeOnEscape = (event) => { if (event.key === 'Escape') setOpen(false); };
    document.addEventListener('keydown', closeOnEscape);
    return () => document.removeEventListener('keydown', closeOnEscape);
  }, [open]);

  const navigate = useCallback((event, href) => {
    event.preventDefault();
    setOpen(false);
    if (isAdmin) { window.location.href = `/${href}`; return; }
    const target = document.querySelector(href);
    target?.scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
    history.replaceState(null, '', href);
  }, [isAdmin]);

  const linkProps = (link) => ({
    href: link.href,
    onClick: (event) => navigate(event, link.href),
    'aria-current': active === link.href.slice(1) ? 'true' : undefined,
  });

  return (
    <header className={`site-nav ${scrolled || open ? 'is-scrolled' : ''}`}>
      <nav className="container-x site-nav-inner" aria-label="Main">
        <Link to="/" className="brand" onClick={() => setOpen(false)}>{data.personal.name}</Link>

        {!isAdmin && (
          <ul className="nav-links">
            {links.map((link) => (
              <li key={link.href}><a className="nav-link" {...linkProps(link)}>{link.name}</a></li>
            ))}
          </ul>
        )}

        <div className="nav-actions">
          {isAdmin ? (
            <Link to="/" className="btn btn-secondary btn-small">View site</Link>
          ) : (
            <button type="button" className="menu-button" onClick={() => setOpen((value) => !value)}
              aria-expanded={open} aria-controls="mobile-menu" aria-label={open ? 'Close menu' : 'Open menu'}>
              {open ? <HiX size={20} aria-hidden="true" /> : <HiMenuAlt3 size={20} aria-hidden="true" />}
            </button>
          )}
        </div>
      </nav>

      {open && !isAdmin && (
        <div id="mobile-menu" className="mobile-menu">
          <ul className="container-x">
            {links.map((link) => (
              <li key={link.href}><a {...linkProps(link)}>{link.name}</a></li>
            ))}
          </ul>
        </div>
      )}
    </header>
  );
}
