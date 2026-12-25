// Lines for Byte, the site robot. Common programmer jokes and original quips; facts about the owner only
// where they match the site's content (the S++ compiler uses Bangla keywords).

export type Mood = 'lost' | null;

const PAGE: { match: (path: string) => boolean; line: string }[] = [
  { match: (p) => p === '/', line: 'Scroll down and the core opens up. It never opens up to me.' },
  { match: (p) => p === '/projects', line: 'Hover a card and it tilts. I asked my gyroscope. It said no.' },
  { match: (p) => p.startsWith('/projects/'), line: 'Concept screens are labelled as concepts. I’m labelled too: concept robot.' },
  { match: (p) => p === '/research', line: 'Planted text in the corpus? Not on my watch.' },
  { match: (p) => p === '/about', line: 'Abdullah built a compiler with Bangla keywords. I only speak binary.' },
  { match: (p) => p === '/contact', line: 'The form opens your email app. I’m a robot, not a mail server.' },
];

export const LOST = 'I looked everywhere. This page isn’t in my index.';
export const WAKE = 'I wasn’t asleep. I was in low-power mode.';
export const DANCE = 'Five clicks! Running victory_dance.exe';

export const GENERAL = [
  'I’d tell you a UDP joke, but you might not get it.',
  'It works on my machine. I am the machine.',
  'Why do programmers prefer dark mode? Light attracts bugs.',
  'There are 10 kinds of robots: those who read binary and those who don’t.',
  'A SQL query walks into a bar, sees two tables and asks: may I join you?',
  'I asked for a byte to eat. They gave me 8 bits.',
  'Knock knock. Race condition. Who’s there?',
  '!false. It’s funny because it’s true.',
  'My favourite snack? Microchips.',
  'I don’t have bugs. I have undocumented features.',
];

export function pageLine(path: string, mood: Mood) {
  if (mood === 'lost') return LOST;
  return PAGE.find((p) => p.match(path))?.line ?? null;
}

/** Next general joke, never the same one twice in a row. */
export function nextJoke(previous: number) {
  if (GENERAL.length < 2) return 0;
  if (previous < 0 || previous >= GENERAL.length) return Math.floor(Math.random() * GENERAL.length);
  const n = Math.floor(Math.random() * (GENERAL.length - 1));
  return n >= previous ? n + 1 : n;
}
