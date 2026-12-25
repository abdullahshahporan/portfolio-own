import Image from 'next/image';
import Link from 'next/link';
import { site } from '@/data/site';
import { Reveal, SectionHead } from '@/components/ui/Reveal';

export function AboutTeaser() {
  return (
    <section className="section container-x" aria-labelledby="about-title">
      <div className="grid items-center gap-12 md:grid-cols-[minmax(0,4fr)_minmax(0,7fr)]">
        <Reveal className="portrait mx-auto w-full max-w-sm md:max-w-none">
          <Image src="/images/profile.webp" alt={`Portrait of ${site.name}`} width={948} height={960} sizes="(min-width: 768px) 34vw, 90vw" />
        </Reveal>
        <div>
          <SectionHead id="about-title" title="Studying at KUET, shipping on the side.">{site.bio}</SectionHead>
          <Reveal><Link href="/about" className="btn btn-ghost">More about me</Link></Reveal>
        </div>
      </div>
    </section>
  );
}
