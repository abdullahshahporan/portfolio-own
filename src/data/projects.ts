// Every fact here comes from the project's public GitHub repository (README, primary language, homepage field),
// read in December 2026. Repos whose README is framework boilerplate get a short record and `pending` sections.
// Not listed: AI-Based-Income-Expense, whose README is a public tutorial's, until the owner confirms authorship.
// `featured` marks the homepage stories (the KUET system and the S++ compiler); every project stays on /projects.
// `mockup` visuals are animated concept screens drawn for this site from the project's name and README.
// They are always labelled as concepts and never presented as screenshots of the real app.

export type Category = 'Full-stack' | 'Mobile' | 'Academic';

export type Visual =
  | { kind: 'image'; src: string; width: number; height: number; alt: string; motion?: string }
  | { kind: 'code'; code: string; label: string }
  | { kind: 'spec'; rows: [string, string][]; label: string }
  | { kind: 'placeholder'; label: string }
  | { kind: 'mockup'; screen: DemoScreenId; label: string };

export type DemoScreenId = 'mrt' | 'medihive' | 'bloodcamp' | 'agri' | 'nid' | 'kuet-app' | 'medinexus';
const CONCEPT = 'Concept screen, not a screenshot';

export type Project = {
  slug: string;
  title: string;
  repo: string;
  demo?: string;
  year: string;
  category: Category;
  featured: boolean;
  summary: string;
  stack: string[];
  points: string[];
  architecture?: { label: string; detail: string }[];
  contribution?: string;
  visual: Visual;
  caption: string;
  // Case-study sections still waiting for the owner. Shown as an explicit list, never filled in.
  pending: string[];
};

const repo = (name: string) => `https://github.com/abdullahshahporan/${name}`;
const OWNER_SECTIONS = ['Problem statement', 'Personal contribution', 'Challenges', 'Lessons learned'];

export const projects: Project[] = [
  {
    slug: 'kuet-cse-automation-web-portal',
    title: 'KUET CSE Automation, web portal',
    repo: repo('KUET-CSE-Automation-Web-Portal'),
    demo: 'https://kuet-cse-automation-web-portal.vercel.app',
    year: '2026',
    category: 'Full-stack',
    featured: true,
    summary: 'The administrative core of a department automation system: routines, rooms, exams, notices and a public CMS.',
    stack: ['Next.js', 'TypeScript', 'Supabase', 'PostgreSQL', 'Tailwind CSS', 'Electron'],
    points: [
      'One PostgreSQL database shared with the Flutter app and a live TV display for department monitors.',
      'Class-routine builder that blocks double-booked rooms and teachers, with PDF export.',
      'Role-based dashboards for admins, teachers and students, with bcrypt-hashed sign-in.',
    ],
    architecture: [
      { label: 'Web portal', detail: 'Next.js and TypeScript, packaged for desktop with Electron' },
      { label: 'Database', detail: 'Supabase PostgreSQL, one schema for every client' },
      { label: 'Other clients', detail: 'The Flutter mobile app and a TV display read the same data' },
    ],
    visual: {
      kind: 'image',
      src: '/projects/kuet-portal-signin.webp',
      motion: '/projects/kuet-portal-walkthrough.webp',
      width: 1920,
      height: 945,
      alt: 'Sign-in screen of the KUET CSE Automation portal',
    },
    caption: 'Sign-in screen, from the repository.',
    pending: OWNER_SECTIONS,
  },
  {
    slug: 'kuet-cse-automation-mobile-app',
    title: 'KUET CSE Automation, mobile app',
    repo: repo('KUET-CSE-Automation-Mobile--App'),
    year: '2026',
    category: 'Mobile',
    featured: true,
    summary: 'A role-aware Flutter client for students, teachers and class representatives, on the same backend as the portal.',
    stack: ['Flutter', 'Dart', 'Supabase', 'Firebase Cloud Messaging'],
    points: [
      'Geo-attendance that checks the time window, enrolment, Haversine distance and device biometrics.',
      'Notices arrive through Supabase Realtime and FCM push, with deep links to the right screen.',
      'Class representatives book rooms against live routines, first come first served.',
    ],
    architecture: [
      { label: 'App', detail: 'Flutter and Dart, one codebase for every role' },
      { label: 'Data', detail: 'The portal’s Supabase PostgreSQL, with Realtime subscriptions' },
      { label: 'Push', detail: 'Firebase Cloud Messaging with deep links' },
    ],
    visual: { kind: 'mockup', screen: 'kuet-app', label: CONCEPT },
    caption: 'Concept screen of the geo-attendance flow described in the README. The repository has no screenshots yet.',
    pending: ['Screenshots', ...OWNER_SECTIONS],
  },
  {
    slug: 's-plus-plus-compiler',
    title: 'S++, a compiler with Bangla keywords',
    repo: repo('compiler'),
    year: '2026',
    category: 'Academic',
    featured: true,
    summary: 'A six-phase compiler for a language written with Bangla keywords, built for the CSE 3212 Compiler Design Lab.',
    stack: ['C', 'Flex', 'Bison', 'Make'],
    points: [
      'Flex lexer and Bison parser build an AST, then semantic analysis checks types and arity.',
      'A tree-walk interpreter runs programs; a TAC generator emits three-address code.',
      'An optimizer does constant folding and propagation, and the AST is translated to C.',
    ],
    architecture: [
      { label: 'Front end', detail: 'Flex lexer, Bison grammar, AST' },
      { label: 'Middle', detail: 'Semantic checks, three-address code, constant folding' },
      { label: 'Back ends', detail: 'Tree-walk interpreter and a C translator' },
    ],
    visual: {
      kind: 'code',
      label: 'Example program from the README',
      code: `purno add(purno a, purno b) shuru
    ferot a jog b;
shesh

purno main() shuru
    purno x = 10;
    purno y = 20;
    purno sum = add(x, y);
    dekhao("Sum =");
    dekhao(sum);
    ferot 0;
shesh`,
    },
    caption: 'purno is int, shuru and shesh open and close a block, jog is +, dekhao prints.',
    pending: OWNER_SECTIONS,
  },
  {
    slug: 'mrt-ticketing-system',
    title: 'MRT Ticketing System',
    repo: repo('mrt-ticketing-system'),
    year: '2025',
    category: 'Full-stack',
    featured: false,
    summary: 'A ticketing system for Mass Rapid Transit, built on Laravel.',
    stack: ['Laravel', 'PHP', 'Blade', 'TypeScript'],
    points: [],
    visual: { kind: 'mockup', screen: 'mrt', label: CONCEPT },
    caption: 'Concept screen drawn from the project name, with sample data. Real screenshots pending.',
    pending: ['Feature list', 'Screenshots', 'Architecture', ...OWNER_SECTIONS],
  },
  {
    slug: 'medihive',
    title: 'MediHive',
    repo: repo('MediHive'),
    year: '2024',
    category: 'Mobile',
    featured: false,
    summary: 'A medicine tracking app built with Flutter.',
    stack: ['Flutter', 'Dart'],
    points: [],
    visual: { kind: 'mockup', screen: 'medihive', label: CONCEPT },
    caption: 'Concept screen drawn from the repository description, with sample data. Real screenshots pending.',
    pending: ['Feature list', 'Screenshots', 'Architecture', ...OWNER_SECTIONS],
  },
  {
    slug: 'blood-camp-management',
    title: 'Blood Camp Management',
    repo: repo('Blood-Camp-Management'),
    year: '2025',
    category: 'Full-stack',
    featured: false,
    summary: 'A PHP web application for running blood donation camps.',
    stack: ['PHP', 'HTML'],
    points: [],
    visual: { kind: 'mockup', screen: 'bloodcamp', label: CONCEPT },
    caption: 'Concept screen drawn from the project name, with sample data. Real screenshots pending.',
    pending: ['Feature list', 'Screenshots', 'Architecture', ...OWNER_SECTIONS],
  },
  {
    slug: 'medinexus',
    title: 'MediNexus',
    repo: repo('MediNexus'),
    year: '2025',
    category: 'Mobile',
    featured: false,
    summary: 'A Flutter healthcare app concept that routes patients and doctors to their own dashboards.',
    stack: ['Flutter', 'Dart', 'Provider', 'Supabase'],
    points: [
      'Role selection decides which dashboard a user lands on after sign-in.',
      'Patient dashboard with home, appointments, health tracking and profile tabs.',
      'Email sign-in prepared for Supabase, state managed with Provider.',
    ],
    contribution: 'Built with Asif Jawad, as credited in the README.',
    visual: { kind: 'mockup', screen: 'medinexus', label: CONCEPT },
    caption: 'Concept screen of the role selection described in the README. The repository has no screenshots yet.',
    pending: ['Screenshots', 'Problem statement', 'Challenges', 'Lessons learned'],
  },
  {
    slug: 'smart-agriculture-system',
    title: 'Smart Agriculture System',
    repo: repo('Smart-Agriculture-System'),
    year: '2025',
    category: 'Mobile',
    featured: false,
    summary: 'An IoT agriculture project with a Flutter companion app.',
    stack: ['Flutter', 'Dart', 'HTML'],
    points: [],
    visual: { kind: 'mockup', screen: 'agri', label: CONCEPT },
    caption: 'Concept screen drawn from the project name, with sample readings. Real screenshots pending.',
    pending: ['Feature list', 'Hardware', 'Screenshots', ...OWNER_SECTIONS],
  },
  {
    slug: 'nid-system-online-portal',
    title: 'NID System Online Portal',
    repo: repo('Nid_System_Online_Portal'),
    year: '2023',
    category: 'Academic',
    featured: false,
    summary: 'A console-based National ID portal in C++, written as an object-oriented programming exercise.',
    stack: ['C++'],
    points: [],
    visual: { kind: 'mockup', screen: 'nid', label: CONCEPT },
    caption: 'Concept of the console menu, drawn from the project name. Real output pending.',
    pending: ['Feature list', 'Screenshots', ...OWNER_SECTIONS],
  },
];

export const projectBySlug = (slug: string) => projects.find((p) => p.slug === slug);
