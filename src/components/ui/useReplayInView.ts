import { useInView } from 'motion/react';
import { useState, type RefObject } from 'react';

/**
 * For entrances that play every time the visitor scrolls to an element: true once `amount` of it is on screen,
 * and false again only after it has left the screen entirely. The reset therefore happens unseen, and nothing
 * flickers when the page rests with the element at the edge of the screen.
 */
export function useReplayInView(ref: RefObject<Element | null>, amount = 0.25) {
  const near = useInView(ref, { amount });
  const onScreen = useInView(ref);
  const [shown, setShown] = useState(false);
  // Adjusted during render (React's pattern for state that follows other values), so no extra effect pass.
  if (near && !shown) setShown(true);
  else if (!onScreen && shown) setShown(false);
  return shown;
}
