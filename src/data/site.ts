// Identity and contact facts. Sources: the first handoff kit's verified-profile list and the owner's own earlier
// portfolio data. Anything not confirmed by either stays out. Education and roles live in journey.ts.

export const site = {
  name: 'Abdullah Md. ShahPoran',
  // The hero sets the name on two lines; the surname takes the warm italic.
  firstName: 'Abdullah Md.',
  surname: 'ShahPoran',
  // Other ways people write the name, for search engines (page title, description and structured data).
  altNames: ['ShahPoran', 'Shah Poran', 'Shahporan', 'Abdullah ShahPoran', 'Abdullah Shah Poran', 'Abdullah Md Shahporan'],
  monogram: 'SP',
  school: 'Khulna University of Engineering & Technology',
  schoolShort: 'KUET',
  department: 'Computer Science and Engineering',
  location: 'Khulna, Bangladesh',
  email: 'abdullahshahporan@gmail.com',
  github: 'https://github.com/abdullahshahporan',
  githubUser: 'abdullahshahporan',
  linkedin: 'https://www.linkedin.com/in/abdullah-md-shahporan-39b438245/',
  // The owner's mobile number, given by the owner for Byte's Call and WhatsApp buttons (Dec 2026).
  phone: '+8801759223522',
  phoneDisplay: '+880 1759-223522',
  // No CV has been supplied, so no download link is rendered anywhere.
  resume: null as string | null,
  // The department system and the RAG research, in one sentence, from the cinematic kit.
  lede: 'I build software for my department at KUET and study how AI answers change when its sources disagree.',
  // From the owner's earlier contact page.
  availability: 'Open to internships, collaborations and freelance work.',
  // Condensed from the owner's earlier about text plus the research focus.
  bio: "I'm a Computer Science and Engineering student at KUET. I build web and mobile software end to end, and my research looks at how retrieval-augmented generation can be attacked and defended.",
  // SITE_URL wins; on Vercel the production domain is used when it is not set, so canonical URLs never say localhost.
  url:
    process.env.SITE_URL ??
    (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : 'http://localhost:3000'),
} as const;

// One page: every link goes to a section of the homepage (the old page addresses redirect there, see next.config.ts).
export const nav = [
  { id: 'projects', label: 'Work' },
  { id: 'research', label: 'Research' },
  { id: 'about', label: 'About' },
] as const;

export const contactLink = { id: 'contact', label: 'Get in touch' } as const;

/** Homepage sections in page order, and the menu entry each one lights up (the story lights none). */
export const sections = [
  { id: 'story', nav: null },
  { id: 'projects', nav: 'projects' },
  { id: 'research', nav: 'research' },
  { id: 'about', nav: 'about' },
  { id: 'contact', nav: 'contact' },
] as const;
