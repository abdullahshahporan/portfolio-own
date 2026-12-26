import { KineticName, ScrambleLine } from '@/components/story/HeroType';
import { StoryPlayer } from '@/components/story/StoryPlayer';
import { site } from '@/data/site';

// The name-led hero from the cinematic kit. The intro and its h1 are server-rendered (the name rises letter by
// letter and the place line decodes itself once scripts run); the player around them is the client part.
export function Hero() {
  return (
    <StoryPlayer
      intro={
        <>
          <p className="story-meta">
            <span><ScrambleLine text="KUET CSE / Khulna" /><span className="country">, Bangladesh</span></span>
          </p>
          <KineticName id="story-title" className="story-name">
            <span>{site.firstName}</span> <em>{site.surname}</em>
          </KineticName>
          <p>{site.lede}</p>
        </>
      }
    />
  );
}
