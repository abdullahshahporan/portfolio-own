import Image from 'next/image';
import { site } from '@/data/site';
import { CopyEmail } from '@/components/contact/CopyEmail';
import { GitHubIcon, LinkedInIcon } from '@/components/ui/Icons';
import { Reveal } from '@/components/ui/Reveal';

export function ContactBand() {
  return (
    <section className="section container-x" aria-labelledby="cta-title">
      <Reveal className="panel cta-panel">
        <Image src="/images/core-exploded.webp" alt="" aria-hidden="true" width={1100} height={850} className="cta-art hidden lg:block" sizes="40vw" />
        <span className="rule" aria-hidden="true" />
        <h2 id="cta-title" className="cta-title">Let&apos;s build something meaningful.</h2>
        <p className="muted max-w-xl text-[1.1rem]">Open to internships, collaborations and freelance work.</p>
        <a href={`mailto:${site.email}`} className="cta-email">{site.email}</a>
        <div className="flex flex-wrap gap-3">
          <CopyEmail email={site.email} className="btn btn-primary" />
          <a href={site.github} target="_blank" rel="noreferrer" className="btn btn-ghost"><GitHubIcon />GitHub</a>
          <a href={site.linkedin} target="_blank" rel="noreferrer" className="btn btn-ghost"><LinkedInIcon />LinkedIn</a>
        </div>
      </Reveal>
    </section>
  );
}
