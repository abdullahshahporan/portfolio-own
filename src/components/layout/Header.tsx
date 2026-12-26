'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useRef, useState, useSyncExternalStore, type MouseEvent } from 'react';
import { contactLink, nav, sections, site } from '@/data/site';
import { CloseIcon, GitHubIcon, MailIcon, MenuIcon } from '@/components/ui/Icons';
import { SectionLink } from './SectionLink';

type NavId = (typeof sections)[number]['nav'];

const subscribeScroll = (cb: () => void) => {
  window.addEventListener('scroll', cb, { passive: true });
  return () => window.removeEventListener('scroll', cb);
};
const scrolledNow = () => window.scrollY > 8;

// The kit's header: the SP mark, three links, GitHub and a "Get in touch" pill. It stays at the top of the window;
// once the page scrolls it gets a glass backdrop and tightens a little. On the homepage the link for the section
// under the middle of the window is marked as current. Below 671 px the links fold into a small menu.
export function Header() {
  const pathname = usePathname();
  const home = pathname === '/';
  const scrolled = useSyncExternalStore(subscribeScroll, scrolledNow, () => false);
  const [open, setOpen] = useState(false);
  const [lastPath, setLastPath] = useState(pathname);
  const [spied, setSpied] = useState<NavId>(null);
  const button = useRef<HTMLButtonElement>(null);
  const menu = useRef<HTMLElement>(null);
  const current = home ? spied : null;

  // Close the menu when the route changes (state derived during render, not in an effect).
  if (pathname !== lastPath) {
    setLastPath(pathname);
    setOpen(false);
  }

  useEffect(() => {
    if (!open) return undefined;
    menu.current?.querySelector('a')?.focus();
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpen(false);
        button.current?.focus();
      }
    };
    const onPointer = (event: PointerEvent) => {
      const target = event.target as Node;
      if (!menu.current?.contains(target) && !button.current?.contains(target)) setOpen(false);
    };
    document.addEventListener('keydown', onKey);
    document.addEventListener('pointerdown', onPointer);
    return () => {
      document.removeEventListener('keydown', onKey);
      document.removeEventListener('pointerdown', onPointer);
    };
  }, [open]);

  // Scroll spy: a one-pixel line just above the middle of the window; the section crossing it is current.
  useEffect(() => {
    if (!home) return undefined;
    const navOf = new Map<string, NavId>(sections.map((s) => [s.id, s.nav]));
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => { if (e.isIntersecting) setSpied(navOf.get(e.target.id) ?? null); }),
      { rootMargin: '-45% 0px -54% 0px' },
    );
    sections.forEach((s) => {
      const el = document.getElementById(s.id);
      if (el) io.observe(el);
    });
    return () => io.disconnect();
  }, [home]);

  // On the homepage the mark goes back to the top without reloading anything.
  const toTop = (event: MouseEvent<HTMLAnchorElement>) => {
    if (!home) return;
    event.preventDefault();
    window.scrollTo({ top: 0 });
  };
  const close = () => setOpen(false);

  return (
    <header className="site-header" data-scrolled={scrolled}>
      <div className="container-x header-row">
        <Link href="/" className="mark" aria-label={`${site.name}, home`} onClick={toTop}>
          S<b>P</b>
        </Link>

        <nav ref={menu} id="site-nav" aria-label="Main" className="site-nav" data-open={open}>
          {nav.map((item) => (
            <SectionLink key={item.id} id={item.id} aria-current={current === item.id ? 'true' : undefined} onClick={close}>
              {item.label}
            </SectionLink>
          ))}
        </nav>

        <div className="header-right">
          <a href={site.github} className="header-github" rel="noreferrer" target="_blank" aria-label="GitHub profile">
            <GitHubIcon />
            <span aria-hidden="true">GitHub</span>
          </a>
          <SectionLink id={contactLink.id} className="pill" aria-current={current === contactLink.id ? 'true' : undefined}>
            <MailIcon />
            {contactLink.label}
          </SectionLink>
          {/* On phones Byte, the site guide, sits here: RobotBuddy draws its button over this space. */}
          <span className="buddy-spot" aria-hidden="true" />
          <button
            ref={button}
            type="button"
            className="menu-btn"
            aria-expanded={open}
            aria-controls="site-nav"
            aria-label={open ? 'Close menu' : 'Menu'}
            onClick={() => setOpen((v) => !v)}
          >
            {open ? <CloseIcon /> : <MenuIcon />}
          </button>
        </div>
      </div>
    </header>
  );
}
