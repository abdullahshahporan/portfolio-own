import { cacheLife } from 'next/cache';
import { contactLink, nav, site } from '@/data/site';
import { ContactForm } from '@/components/contact/ContactForm';
import { CopyEmail } from '@/components/contact/CopyEmail';
import { GitHubIcon, LinkedInIcon, MailIcon, PinIcon } from '@/components/ui/Icons';
import { Reveal } from '@/components/ui/Reveal';
import { SectionTitle } from '@/components/ui/SectionTitle';
import { SectionLink } from './SectionLink';

const links = [
  { href: `mailto:${site.email}`, label: 'Email', value: site.email, Icon: MailIcon, external: false },
  { href: site.github, label: 'GitHub', value: 'github.com/abdullahshahporan', Icon: GitHubIcon, external: true },
  { href: site.linkedin, label: 'LinkedIn', value: 'linkedin.com/in/abdullah-md-shahporan', Icon: LinkedInIcon, external: true },
];

/** The copyright year, read once and cached (Next's pattern for a footer year: the page stays prerendered). */
async function currentYear() {
  'use cache';
  cacheLife('max');
  return new Date().getFullYear();
}

// The contact section closes every page, so "Get in touch" always lands here: the addresses (in from the left,
// one by one), a copy button and a message form (in from the right) that opens the visitor's own email app. Then
// the section links and the copyright line. Addresses wrap rather than cut off, so the whole email can be read on
// the narrowest phone.
/** An address may wrap only before its @, never inside a word, so no letter is ever left alone on a line. */
function breakAtSign(value: string) {
  const at = value.indexOf('@');
  if (at <= 0) return value;
  return <><span className="nowrap">{value.slice(0, at)}</span><wbr /><span className="nowrap">{value.slice(at)}</span></>;
}

export async function Footer() {
  const year = await currentYear();
  return (
    <footer id={contactLink.id} className="site-footer" aria-labelledby="contact-title">
      <div className="container-x">
        <div className="contact-grid">
          <div className="grid content-start gap-7">
            <div className="grid gap-4">
              <SectionTitle id="contact-title" lead="Get in" accent="touch" className="foot-title" />
              <Reveal delay={0.14}>
                <p className="foot-lede">{site.availability}</p>
              </Reveal>
            </div>
            <ul className="grid gap-3">
              {links.map(({ href, label, value, Icon, external }, i) => (
                <Reveal as="li" key={label} from="left" delay={0.08 + i * 0.08}>
                  <a href={href} className="panel contact-link" {...(external ? { target: '_blank', rel: 'noreferrer' } : {})}>
                    <span className="contact-icon"><Icon /></span>
                    <span className="grid min-w-0"><strong>{label}</strong><span className="muted contact-value">{breakAtSign(value)}</span></span>
                  </a>
                </Reveal>
              ))}
              <Reveal as="li" from="left" delay={0.08 + links.length * 0.08}>
                <div className="panel contact-link">
                  <span className="contact-icon"><PinIcon /></span>
                  <span className="grid"><strong>Location</strong><span className="muted">{site.location}</span></span>
                </div>
              </Reveal>
            </ul>
            <CopyEmail email={site.email} />
          </div>
          <Reveal from="right" delay={0.16} className="panel contact-form">
            <h3>Write a message</h3>
            <ContactForm to={site.email} />
          </Reveal>
        </div>

        <Reveal className="foot-meta">
          <nav aria-label="Footer">
            <ul>
              <li><SectionLink id="story">Home</SectionLink></li>
              {nav.map((item) => <li key={item.id}><SectionLink id={item.id}>{item.label}</SectionLink></li>)}
              <li><a href="#main">Back to top</a></li>
            </ul>
          </nav>
          <p className="note foot-copy">© {year} {site.name}. All rights reserved.</p>
        </Reveal>
      </div>
    </footer>
  );
}
