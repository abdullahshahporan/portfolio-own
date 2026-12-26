import { contactLink, nav, site } from '@/data/site';
import { ContactForm } from '@/components/contact/ContactForm';
import { CopyEmail } from '@/components/contact/CopyEmail';
import { GitHubIcon, LinkedInIcon, MailIcon, PinIcon } from '@/components/ui/Icons';
import { Reveal } from '@/components/ui/Reveal';
import { SectionLink } from './SectionLink';

const links = [
  { href: `mailto:${site.email}`, label: 'Email', value: site.email, Icon: MailIcon, external: false },
  { href: site.github, label: 'GitHub', value: 'github.com/abdullahshahporan', Icon: GitHubIcon, external: true },
  { href: site.linkedin, label: 'LinkedIn', value: 'linkedin.com/in/abdullah-md-shahporan', Icon: LinkedInIcon, external: true },
];

// The contact section closes every page, so "Get in touch" always lands here: the addresses, a copy button and a
// message form that opens the visitor's own email app. Then the section links and credits. Addresses wrap rather
// than cut off, so the whole email can be read on the narrowest phone.
export function Footer() {
  return (
    <footer id={contactLink.id} className="site-footer" aria-labelledby="contact-title">
      <div className="container-x">
        <div className="contact-grid">
          <div className="grid content-start gap-7">
            <Reveal className="grid gap-4">
              <h2 id="contact-title" className="section-title foot-title">Get in <em>touch</em></h2>
              <p className="foot-lede">{site.availability}</p>
            </Reveal>
            <ul className="grid gap-3">
              {links.map(({ href, label, value, Icon, external }, i) => (
                <Reveal as="li" key={label} delay={0.08 + i * 0.07}>
                  <a href={href} className="panel contact-link" {...(external ? { target: '_blank', rel: 'noreferrer' } : {})}>
                    <span className="contact-icon"><Icon /></span>
                    <span className="grid min-w-0"><strong>{label}</strong><span className="muted contact-value">{value}</span></span>
                  </a>
                </Reveal>
              ))}
              <Reveal as="li" delay={0.08 + links.length * 0.07}>
                <div className="panel contact-link">
                  <span className="contact-icon"><PinIcon /></span>
                  <span className="grid"><strong>Location</strong><span className="muted">{site.location}</span></span>
                </div>
              </Reveal>
            </ul>
            <CopyEmail email={site.email} />
          </div>
          <Reveal delay={0.12} className="panel contact-form">
            <h3>Write a message</h3>
            <ContactForm to={site.email} />
          </Reveal>
        </div>

        <div className="foot-meta">
          <div className="grid gap-4">
            <nav aria-label="Footer">
              <ul>
                <li><SectionLink id="story">Home</SectionLink></li>
                {nav.map((item) => <li key={item.id}><SectionLink id={item.id}>{item.label}</SectionLink></li>)}
                <li><a href="#main">Back to top</a></li>
              </ul>
            </nav>
            <div className="foot-credits note">
              <p>{site.department}, {site.schoolShort}. {site.location}.</p>
              <p>The story scenes are AI-generated illustrations, not photographs.</p>
              <p>Built with Next.js and React Three Fiber.</p>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
