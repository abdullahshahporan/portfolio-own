import { CoreTrack } from '@/components/three/CoreTrack';
import { Hero } from '@/components/sections/Hero';
import { SelectedWork } from '@/components/sections/SelectedWork';
import { ResearchTeaser } from '@/components/sections/ResearchTeaser';
import { Expertise } from '@/components/sections/Expertise';
import { AboutTeaser } from '@/components/sections/AboutTeaser';
import { ContactBand } from '@/components/sections/ContactBand';

// One scroll from the core to the two featured stories, then research, then the toolkit.
export default function Home() {
  return (
    <>
      <CoreTrack hero={<Hero />} />
      <SelectedWork />
      <ResearchTeaser />
      <Expertise />
      <AboutTeaser />
      <ContactBand />
    </>
  );
}
