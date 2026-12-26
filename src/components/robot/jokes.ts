// Lines for Byte, the site robot. Common programmer jokes and original quips; facts about the owner only
// where they match the site's content (the S++ compiler uses Bangla keywords).

export type Mood = 'lost' | null;

// By page, and on the homepage by the section on screen. The contact section closes every page.
const PAGE: { match: (path: string, section: string | null) => boolean; line: string }[] = [
  { match: (_, s) => s === 'contact', line: 'The form opens your email app. I’m a robot, not a mail server.' },
  { match: (p, s) => p === '/' && s === 'projects', line: 'Hover a card and it tilts. I asked my gyroscope. It said no.' },
  { match: (p, s) => p === '/' && s === 'research', line: 'Planted text in the corpus? Not on my watch.' },
  { match: (p, s) => p === '/' && s === 'about', line: 'Abdullah built a compiler with Bangla keywords. I only speak binary.' },
  { match: (p) => p === '/', line: 'The story plays by itself. Eight chapters, and I’m in none of them. Yet.' },
  { match: (p) => p.startsWith('/projects/'), line: 'Concept screens are labelled as concepts. I’m labelled too: concept robot.' },
];

export const LOST = 'I looked everywhere. This page isn’t in my index.';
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

// Now and then Byte asks for a tap in a bubble; tapped, it shouts one of the quips while it dances.
export const TEASERS = [
  'Psst. Tap me.',
  'I do robot tricks. Tap!',
  'Bored? Poke the robot.',
  'Tap me. I promise not to byte.',
  'I know a UDP joke. Tap?',
  'Need a guide? Tap me.',
  'Tap for a tiny robot dance.',
  'Hello, world! Tap me.',
  'One tap. Zero bugs. Probably.',
  'My dance moves are O(1). Tap!',
  'Want to call Abdullah? Tap!',
  'WhatsApp Abdullah? Tap me.',
];

export const QUIPS = ['Ta-da!', 'Beep boop!', 'You rang?', 'Hello, world!', 'Wheee!', 'Boot complete!', 'Dance mode: on', 'sudo dance'];

export function pageLine(path: string, mood: Mood, section: string | null = null) {
  if (mood === 'lost') return LOST;
  return PAGE.find((p) => p.match(path, section))?.line ?? null;
}

/** A random index below `length` that is not `previous` (when there is a choice). */
export function nextOf(length: number, previous: number) {
  if (length < 2) return 0;
  if (previous < 0 || previous >= length) return Math.floor(Math.random() * length);
  const n = Math.floor(Math.random() * (length - 1));
  return n >= previous ? n + 1 : n;
}

/** Next general joke, never the same one twice in a row. */
export function nextJoke(previous: number) {
  return nextOf(GENERAL.length, previous);
}
