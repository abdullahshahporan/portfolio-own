import type { Metadata } from 'next';
import Image from 'next/image';
import { roles, site, timeline } from '@/data/site';
import { Expertise } from '@/components/sections/Expertise';
import { AboutScene } from '@/components/three/PageScenes';
import { Reveal, SectionHead } from '@/components/ui/Reveal';

export const metadata: Metadata = {
  title: 'About',
  description: `About ${site.name}, ${site.department} student at ${site.schoolShort}.`,
  alternates: { canonical: '/about' },
};

export default function AboutPage() {
  return (
    <>
      <div className="section container-x">
        <div className="grid items-center gap-12 md:grid-cols-[minmax(0,7fr)_minmax(0,5fr)]">
          <Reveal className="section-head mb-0">
            <span className="rule" aria-hidden="true" />
            <h1 className="page-title">Studying at KUET, shipping on the side.</h1>
            <p>{site.bio}</p>
          </Reveal>
          <div className="portrait-stage">
            <AboutScene className="scene-about" />
            <Reveal delay={0.1} className="portrait">
              <Image src="/images/profile.webp" alt={`Portrait of ${site.name}`} width={948} height={960} priority sizes="(min-width: 768px) 28vw, 70vw" />
            </Reveal>
          </div>
        </div>
      </div>

      <section className="section container-x pt-0" aria-labelledby="path">
        <div className="grid gap-14 lg:grid-cols-2">
          <div>
            <SectionHead id="path" title="Path so far." />
            <ol className="timeline">
              {timeline.map((t, i) => (
                <Reveal as="li" key={t.title} delay={i * 0.08}>
                  <h3 className="text-xl">{t.title}</h3>
                  <p className="text-fg-muted">{t.place}</p>
                  <p className="faint text-[0.95rem]">{t.note}</p>
                </Reveal>
              ))}
            </ol>
          </div>
          <div>
            <SectionHead title="Roles." />
            <ul className="grid gap-4">
              {roles.map((r, i) => (
                <Reveal as="li" key={r.place} delay={i * 0.08} className="panel grid gap-1 p-6">
                  <strong className="font-display text-lg">{r.title}</strong>
                  <span className="muted">{r.place}</span>
                </Reveal>
              ))}
            </ul>
            <p className="faint mt-4 text-sm">Dates are left out until confirmed.</p>
          </div>
        </div>
      </section>

      <div className="container-x"><Expertise /></div>
    </>
  );
}
