import Link from 'next/link';
import { nav, site } from '@/data/site';
import { GitHubIcon, LinkedInIcon, MailIcon } from '@/components/ui/Icons';
import { RobotToggle } from '@/components/robot/RobotToggle';
import { MotionToggle } from './MotionToggle';

export function Footer() {
  return (
    <footer className="site-footer">
      <div className="container-x grid gap-10 py-14 md:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)_minmax(0,1fr)]">
        <div className="grid content-start gap-4">
          <Link href="/" className="brand w-fit">
            <span className="monogram" aria-hidden="true">{site.monogram}</span>
            <span className="font-display font-semibold">{site.name}</span>
          </Link>
          <p className="muted max-w-sm text-[0.95rem]">
            {site.department}, {site.schoolShort}. {site.location}.
          </p>
          <div className="flex flex-wrap gap-3"><MotionToggle withLabel /><RobotToggle /></div>
        </div>
        <nav aria-label="Footer">
          <h2 className="mb-3 font-display text-base">Pages</h2>
          <ul className="grid gap-1">
            {nav.map((item) => (
              <li key={item.href}><Link href={item.href} className="muted inline-flex min-h-11 items-center hover:text-fg">{item.label}</Link></li>
            ))}
          </ul>
        </nav>
        <div>
          <h2 className="mb-3 font-display text-base">Elsewhere</h2>
          <ul className="grid gap-1">
            <li><a href={site.github} rel="noreferrer" target="_blank" className="muted inline-flex min-h-11 items-center gap-3 hover:text-fg"><GitHubIcon width={18} height={18} />GitHub</a></li>
            <li><a href={site.linkedin} rel="noreferrer" target="_blank" className="muted inline-flex min-h-11 items-center gap-3 hover:text-fg"><LinkedInIcon width={18} height={18} />LinkedIn</a></li>
            <li><a href={`mailto:${site.email}`} className="muted inline-flex min-h-11 items-center gap-3 hover:text-fg"><MailIcon width={18} height={18} />{site.email}</a></li>
          </ul>
        </div>
      </div>
      <div className="container-x flex flex-wrap justify-between gap-3 border-t border-line py-6 text-sm faint">
        <p>The 3D core is an original model built in Blender for this site.</p>
        <p>Built with Next.js, React Three Fiber and Motion.</p>
      </div>
    </footer>
  );
}
