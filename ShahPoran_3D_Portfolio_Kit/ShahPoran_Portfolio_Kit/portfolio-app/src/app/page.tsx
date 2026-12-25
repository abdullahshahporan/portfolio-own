import { CoreTrack } from '@/components/three/CoreTrack';
import { Hero } from '@/components/sections/Hero';
import { Expertise } from '@/components/sections/Expertise';
import { SelectedWork } from '@/components/sections/SelectedWork';
import { ResearchTeaser } from '@/components/sections/ResearchTeaser';
import { AboutTeaser } from '@/components/sections/AboutTeaser';
import { ContactBand } from '@/components/sections/ContactBand';

export default function Home() {
  return (
    <>
      <CoreTrack hero={<Hero />} after={<Expertise />} />
      <SelectedWork />
      <ResearchTeaser />
      <AboutTeaser />
      <ContactBand />
    </>
  );
}
