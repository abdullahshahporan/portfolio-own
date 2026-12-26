// The owner's story: the eight chapters of the homepage film and the written timeline behind them.
// Sources, checked in December 2026: the owner's earlier portfolio (portfolio-website, index.html, for schools,
// years, GPAs and the scholarship), this repository's earlier src/data/portfolioData.js (KUET, the BCF 2026
// Hackathon and both media roles) and each linked repository's README. Unknown dates stay out, and a repository is
// a project link, never a placement or an award.
// The chapter art is AI-generated concept illustration from the cinematic kit. The owner chose not to label it on
// the page (Dec 2026); no text on the site calls it a photograph of a real place or event.

/** The intro holds longest, so the name and its sentence can be read. The whole story stays under 40 seconds. */
export const INTRO_SECONDS = 6;

export type Chapter = {
  id: string;
  /** Short name, used for the chapter's progress line. */
  label: string;
  image: string;
  /** Seconds on screen. Early chapters are one short line; the later ones carry a little more. */
  seconds: number;
  /** Horizontal point of interest in the art, in percent, used where a narrow screen crops it. */
  focus: number;
  /** Two-line title. The second line is set in the warm italic. Chapter 0 uses the name instead. */
  title?: readonly [string, string];
  /** Place and period, shown under the title. */
  meta?: string;
  text?: string;
  link?: { label: string; href: string };
};

export const chapters: readonly Chapter[] = [
  { id: 'today', label: 'Intro', image: '/story/today.webp', seconds: INTRO_SECONDS, focus: 70 },
  {
    id: 'dhaka',
    label: 'Dhaka',
    image: '/story/dhaka.webp',
    seconds: 4,
    focus: 84,
    title: ['School days', 'in Dhaka'],
    meta: 'Dhaka, 2011–2012',
    text: 'It starts in Dhaka, at Monipur High School & College.',
  },
  {
    id: 'khulna',
    label: 'Khulna',
    image: '/story/khulna.webp',
    seconds: 4,
    focus: 80,
    title: ['From Dhaka', 'to Khulna'],
    meta: 'Khulna, 2012–2019',
    text: 'A new city, and Govt. Laboratory High School: SSC with GPA 5.00.',
  },
  {
    id: 'college',
    label: 'College',
    image: '/story/college.webp',
    seconds: 4,
    focus: 72,
    title: ['The science', 'years'],
    meta: 'City College Khulna, 2019–2021',
    text: 'HSC with a GPA of 5.00, and a Jessore Board Scholarship.',
  },
  {
    id: 'kuet',
    label: 'KUET',
    image: '/story/kuet.webp',
    seconds: 5,
    focus: 70,
    title: ['Building for', 'my campus'],
    meta: 'KUET, since 2022',
    text: 'CSE at KUET, building one timetable system for web, mobile and TV.',
    // Not "See the projects": "View work" sits right under it, so this one opens the system's case study.
    link: { label: 'Open the KUET CSE case study', href: '/projects/kuet-cse-automation-web-portal' },
  },
  {
    id: 'media',
    label: 'Media',
    image: '/story/media.webp',
    seconds: 5,
    focus: 78,
    title: ['Behind the', 'camera'],
    meta: 'Campus life, Media Manager',
    text: 'Running media for two KUET clubs: IEEE Computer Society and Cyber Security.',
  },
  {
    id: 'hackathons',
    label: 'Hackathons',
    image: '/story/hackathons.webp',
    seconds: 5,
    focus: 72,
    title: ['Working against', 'the clock'],
    meta: 'BCF 2026 and Team Skippers',
    text: 'BCF 2026 Hackathon, and Decodify: Phase Shift, a game with Team Skippers.',
    link: { label: 'See the timeline', href: '#journey' },
  },
  {
    id: 'research',
    label: 'Research',
    image: '/story/research.webp',
    seconds: 5,
    focus: 66,
    title: ['Which source', 'can AI trust?'],
    meta: 'RAG security, ongoing',
    text: 'Now: how planted documents steer AI answers, and how to stop them.',
    link: { label: 'Watch how it works', href: '#research' },
  },
];

/** Seconds on screen for each chapter, and when each one starts. */
export const chapterSeconds: readonly number[] = chapters.map((c) => c.seconds);
export const chapterStarts: readonly number[] = chapterSeconds.map((_, i) => chapterSeconds.slice(0, i).reduce((a, b) => a + b, 0));
export const STORY_SECONDS = chapterSeconds.reduce((a, b) => a + b, 0);

/** One entry of the written timeline. `period` is a date range; `status` says what kind of entry it is. */
export type Milestone = {
  period?: string;
  status?: string;
  title: string;
  place?: string;
  detail?: string;
  href?: string;
};

export const education: readonly Milestone[] = [
  { period: '2011–2012', title: 'Monipur High School & College', place: 'Dhaka' },
  { period: '2012–2019', title: 'Govt. Laboratory High School', place: 'Khulna', detail: 'SSC in Science, GPA 5.00 out of 5.00' },
  {
    period: '2019–2021',
    title: 'City College Khulna',
    place: 'Khulna',
    detail: 'HSC in Science, GPA 5.00 out of 5.00, and a Jessore Board Scholarship',
  },
  {
    period: '2022–present',
    title: 'Khulna University of Engineering & Technology',
    place: 'Khulna',
    detail: 'B.Sc. in Computer Science & Engineering',
  },
];

// The same role in two campus organisations. Role dates are not on record, so none are shown.
export const roles: readonly Milestone[] = [
  { status: 'Campus media', title: 'Media Manager', detail: 'IEEE Computer Society KUET Student Branch and KUET Cyber Security Club' },
];

// Hackathon work, credited to the team named in each README. Participation only: no placements are claimed.
export const participation: readonly Milestone[] = [
  {
    status: 'Participant',
    title: 'BCF 2026 Hackathon',
    detail: 'BUET CSE Fest, AI and API preliminary round',
    href: 'https://github.com/abdullahshahporan/bcf-2026-hackathon-preliminary',
  },
  {
    status: 'Team Skippers',
    title: 'Decodify: Phase Shift',
    detail: 'A 2D platformer for the Decode December Online Preliminary Hackathon',
    href: 'https://github.com/abdullahshahporan/Team-Skippers-Decodify',
  },
  {
    status: 'Team HackHive',
    title: 'EduMesh AI',
    detail: 'Education track, 10 Alytics Global Hackathon 2026',
    href: 'https://github.com/abdullahshahporan/HackHive--10-Alytics',
  },
  {
    status: 'Project repository',
    title: 'Emergency Response Platform',
    detail: 'A reference implementation in the pstu_hackathon repository',
    href: 'https://github.com/abdullahshahporan/pstu_hackathon',
  },
];

/** Every row of the written timeline, in the order the kit lists them. */
export const milestones: readonly Milestone[] = [...education, ...roles, ...participation];
