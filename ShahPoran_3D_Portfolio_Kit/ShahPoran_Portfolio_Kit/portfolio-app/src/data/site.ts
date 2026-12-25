// Identity and contact facts. Sources: the handoff kit's verified-profile list (docs/01-PORTFOLIO-PLAN.md)
// and the owner's own earlier portfolio data. Anything not confirmed by either stays out.

export const site = {
  name: 'Abdullah Md. ShahPoran',
  monogram: 'SP',
  school: 'Khulna University of Engineering & Technology',
  schoolShort: 'KUET',
  department: 'Computer Science and Engineering',
  location: 'Khulna, Bangladesh',
  email: 'abdullahshahporan@gmail.com',
  github: 'https://github.com/abdullahshahporan',
  githubUser: 'abdullahshahporan',
  linkedin: 'https://www.linkedin.com/in/abdullah-md-shahporan-39b438245/',
  // No CV has been supplied, so no download link is rendered anywhere.
  resume: null as string | null,
  headline: ['Engineering software.', 'Researching secure AI.'],
  lede: 'Building practical software systems and exploring the security of retrieval-augmented generation.',
  // Condensed from the owner's earlier about text plus the kit's research focus. Owner to confirm wording.
  bio: "I'm a Computer Science and Engineering student at KUET. I build web and mobile software end to end, and my research looks at how retrieval-augmented generation can be attacked and defended.",
  url: process.env.SITE_URL ?? 'http://localhost:3000',
} as const;

export const nav = [
  { href: '/projects', label: 'Work' },
  { href: '/research', label: 'Research' },
  { href: '/about', label: 'About' },
  { href: '/contact', label: 'Contact' },
] as const;

// Owner-provided roles from the earlier portfolio. Dates are left out until confirmed, as the kit asks.
export const timeline = [
  {
    title: 'B.Sc. in Computer Science and Engineering',
    place: 'Khulna University of Engineering & Technology (KUET)',
    note: 'Coursework and labs, including the compiler project in the work section.',
  },
  {
    title: 'Full-stack and mobile development',
    place: 'Academic and personal projects',
    note: 'Web portals, Flutter apps and the shared backend behind them.',
  },
  {
    title: 'AI security research',
    place: 'Ongoing',
    note: 'Attacks on and defences for retrieval-augmented generation.',
  },
] as const;

export const roles = [
  { title: 'Media Manager', place: 'IEEE Computer Society KUET Student Branch' },
  { title: 'Media Manager', place: 'KUET Cyber Security Club' },
] as const;
