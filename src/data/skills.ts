// Skills are listed only with evidence: a project in this portfolio that uses them, or the owner's public profile.
// No levels or percentages.

// `slug` links to a project case study; `href` to a section of the homepage, written /#id.
export type Skill = { name: string; slug?: string; href?: string; source: string };
export type SkillGroup = { group: string; blurb: string; items: Skill[] };

export const skills: SkillGroup[] = [
  {
    group: 'Programming',
    blurb: 'Languages used in the repositories below.',
    items: [
      { name: 'TypeScript', slug: 'kuet-cse-automation-web-portal', source: 'KUET CSE portal' },
      { name: 'Dart', slug: 'kuet-cse-automation-mobile-app', source: 'KUET CSE app' },
      { name: 'C', slug: 's-plus-plus-compiler', source: 'S++ compiler' },
      { name: 'C++', slug: 'nid-system-online-portal', source: 'NID portal' },
      { name: 'PHP', slug: 'blood-camp-management', source: 'Blood Camp Management' },
      { name: 'JavaScript', source: 'GitHub profile' },
      { name: 'Python', source: 'GitHub profile' },
    ],
  },
  {
    group: 'Development',
    blurb: 'Frameworks and services behind shipped projects.',
    items: [
      { name: 'Next.js', slug: 'kuet-cse-automation-web-portal', source: 'KUET CSE portal' },
      { name: 'Flutter', slug: 'kuet-cse-automation-mobile-app', source: 'KUET CSE app' },
      { name: 'Laravel', slug: 'mrt-ticketing-system', source: 'MRT Ticketing' },
      { name: 'Supabase', slug: 'kuet-cse-automation-web-portal', source: 'KUET CSE portal' },
      { name: 'PostgreSQL', slug: 'kuet-cse-automation-web-portal', source: 'KUET CSE portal' },
      { name: 'Firebase Cloud Messaging', slug: 'kuet-cse-automation-mobile-app', source: 'KUET CSE app' },
      { name: 'Electron', slug: 'kuet-cse-automation-web-portal', source: 'KUET CSE portal' },
    ],
  },
  {
    group: 'AI and research',
    blurb: 'Ongoing work, explained in the research section.',
    items: [
      { name: 'RAG security', href: '/#research', source: 'Research, ongoing' },
      { name: 'Data poisoning attacks', href: '/#research', source: 'Research, ongoing' },
      { name: 'Retrieval integrity', href: '/#research', source: 'Research, ongoing' },
    ],
  },
  {
    group: 'Engineering tools',
    blurb: 'Compilers, builds and version control.',
    items: [
      { name: 'Flex and Bison', slug: 's-plus-plus-compiler', source: 'S++ compiler' },
      { name: 'Make', slug: 's-plus-plus-compiler', source: 'S++ compiler' },
      { name: 'Git and GitHub', source: 'Every repository' },
    ],
  },
];
