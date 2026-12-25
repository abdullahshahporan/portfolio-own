import type { Metadata } from 'next';
import { site } from '@/data/site';
import { ContactForm } from '@/components/contact/ContactForm';
import { CopyEmail } from '@/components/contact/CopyEmail';
import { ContactScene } from '@/components/three/PageScenes';
import { GitHubIcon, LinkedInIcon, MailIcon, PinIcon } from '@/components/ui/Icons';
import { Reveal } from '@/components/ui/Reveal';

export const metadata: Metadata = {
  title: 'Contact',
  description: `Contact ${site.name}.`,
  alternates: { canonical: '/contact' },
};

const links = [
  { href: `mailto:${site.email}`, label: 'Email', value: site.email, Icon: MailIcon, external: false },
  { href: site.github, label: 'GitHub', value: 'github.com/abdullahshahporan', Icon: GitHubIcon, external: true },
  { href: site.linkedin, label: 'LinkedIn', value: 'linkedin.com/in/abdullah-md-shahporan', Icon: LinkedInIcon, external: true },
];

export default function ContactPage() {
  return (
    <div className="section container-x">
      <Reveal className="section-head">
        <span className="rule" aria-hidden="true" />
        <h1 className="page-title">Let&apos;s build something meaningful.</h1>
        <p>Open to internships, collaborations and freelance work.</p>
      </Reveal>
      <div className="grid gap-12 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
        <div className="grid content-start gap-4">
          <h2 className="text-xl">Get in touch</h2>
          <ul className="grid gap-3">
            {links.map(({ href, label, value, Icon, external }, i) => (
              <Reveal as="li" key={label} delay={i * 0.06}>
                <a href={href} className="panel contact-link" {...(external ? { target: '_blank', rel: 'noreferrer' } : {})}>
                  <span className="contact-icon"><Icon /></span>
                  <span className="grid min-w-0"><strong>{label}</strong><span className="muted truncate">{value}</span></span>
                </a>
              </Reveal>
            ))}
            <li className="panel contact-link">
              <span className="contact-icon"><PinIcon /></span>
              <span className="grid"><strong>Location</strong><span className="muted">{site.location}</span></span>
            </li>
          </ul>
          <CopyEmail email={site.email} />
          <ContactScene className="scene-contact hidden lg:block" />
        </div>
        <Reveal delay={0.1} className="panel p-6 sm:p-8">
          <h2 className="mb-6 text-xl">Write a message</h2>
          <ContactForm to={site.email} />
        </Reveal>
      </div>
    </div>
  );
}
