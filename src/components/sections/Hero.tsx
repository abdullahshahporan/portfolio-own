import { StoryPlayer } from '@/components/story/StoryPlayer';
import { site } from '@/data/site';

// The name-led hero from the cinematic kit. The intro and its h1 are server-rendered; the player around them is the
// small client part (playback and chapters).
export function Hero() {
  return (
    <StoryPlayer
      intro={
        <>
          <p className="story-meta">
            <span>KUET CSE / Khulna<span className="country">, Bangladesh</span></span>
          </p>
          <h1 id="story-title" className="story-name">
            <span>{site.firstName}</span> <em>{site.surname}</em>
          </h1>
          <p>{site.lede}</p>
        </>
      }
    />
  );
}
