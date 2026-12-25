// Facts taken from each project's public GitHub repo (README, languages, created/pushed dates), December 2026.
// Keyed by repo URL so admin-edited project entries pick these up without a database change.
// `reel` entries get a full chapter in the Work section; the rest only appear in the index.

const repo = (name) => `https://github.com/abdullahshahporan/${name}`;

const caseStudies = {
  [repo('KUET-CSE-Automation-Web-Portal')]: {
    reel: 1,
    year: '2026',
    title: 'KUET CSE Automation, web portal',
    summary: 'The administrative core of a department automation system: routines, rooms, exams, notices and a public CMS.',
    stack: ['Next.js 16', 'TypeScript', 'Supabase', 'PostgreSQL', 'Tailwind CSS', 'Electron'],
    points: [
      'One PostgreSQL database shared with the Flutter app and a live TV display for department monitors.',
      'Class-routine builder that blocks double-booked rooms and teachers, with PDF export.',
      'Role-based dashboards for admins, teachers and students, with bcrypt-hashed sign-in.',
    ],
    media: {
      src: '/projects/kuet-portal-signin.webp',
      motion: '/projects/kuet-portal-walkthrough.webp',
      width: 1920,
      height: 945,
      alt: 'Sign-in screen of the KUET CSE Automation portal',
      caption: 'Sign-in screen of the portal, from the repository. Press play for the recorded walkthrough of the landing page.',
    },
  },
  [repo('KUET-CSE-Automation-Mobile--App')]: {
    reel: 2,
    year: '2026',
    title: 'KUET CSE Automation, mobile app',
    summary: 'A role-aware Flutter client for students, teachers and class representatives, on the same backend as the portal.',
    stack: ['Flutter', 'Dart', 'Supabase', 'Firebase Cloud Messaging'],
    points: [
      'Geo-attendance that checks the time window, enrolment, Haversine distance and device biometrics.',
      'Notices arrive through Supabase Realtime and FCM push, with deep links to the right screen.',
      'Class representatives book rooms against live routines, first come first served.',
    ],
    plate: {
      kind: 'spec',
      caption: 'Feature map from the README. The repository has no screenshots yet.',
      rows: [
        ['Attendance', 'Time window, enrolment, distance, room code, biometrics'],
        ['Schedules', 'Class and exam timetables with countdowns and reminders'],
        ['Notifications', 'Inbox, Supabase Realtime, FCM push, deep links'],
        ['Results', 'Published marks per course offering'],
        ['Room booking', 'Conflict-checked requests by class representatives'],
      ],
    },
  },
  [repo('compiler')]: {
    reel: 3,
    year: '2026',
    title: 'S++, a compiler with Bangla keywords',
    summary: 'A six-phase compiler for a language written with Bangla keywords, built for the CSE 3212 Compiler Design Lab.',
    stack: ['C', 'Flex', 'Bison', 'Make'],
    points: [
      'Flex lexer and Bison parser build an AST, then semantic analysis checks types and arity.',
      'A tree-walk interpreter runs programs; a TAC generator emits three-address code.',
      'An optimizer does constant folding and propagation, and the AST is translated to C.',
    ],
    plate: {
      kind: 'code',
      caption: 'Example program from the README. purno is int, shuru and shesh open and close a block, jog is +, dekhao prints.',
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
  },
  [repo('MediNexus')]: {
    reel: 4,
    year: '2025',
    title: 'MediNexus',
    summary: 'A Flutter healthcare app concept that routes patients and doctors to their own dashboards. Built with Asif Jawad.',
    stack: ['Flutter', 'Dart', 'Provider', 'Supabase'],
    points: [
      'Role selection decides which dashboard a user lands on after sign-in.',
      'Patient dashboard with home, appointments, health tracking and profile tabs.',
      'Email sign-in prepared for Supabase, state managed with Provider.',
    ],
    plate: {
      kind: 'spec',
      caption: 'App flow from the README. The repository has no screenshots yet.',
      rows: [
        ['Splash', 'Animated logo, timed transition'],
        ['Role', 'Patient or doctor'],
        ['Sign in', 'Email and password'],
        ['Dashboard', 'Home, appointments, health track, profile'],
      ],
    },
  },
  [repo('mrt-ticketing-system')]: {
    summary: 'A ticketing system for Mass Rapid Transit, built on Laravel with TypeScript.',
    year: '2025',
    stack: ['Laravel', 'PHP', 'Blade', 'TypeScript'],
  },
  [repo('AI-Based-Income-Expense')]: {
    summary: 'A finance tracker with AI insights, built with Next.js, Supabase, Prisma and the Gemini API.',
    year: '2025',
    stack: ['Next.js', 'Supabase', 'Prisma', 'Clerk', 'Gemini API'],
  },
  [repo('Blood-Camp-Management')]: {
    summary: 'A PHP web application for running blood donation camps.',
    year: '2025',
    stack: ['PHP', 'HTML'],
  },
  [repo('Smart-Agriculture-System')]: {
    summary: 'An IoT agriculture project with a Flutter companion app.',
    year: '2025',
    stack: ['Flutter', 'Dart', 'HTML'],
  },
  [repo('MediHive')]: {
    summary: 'A medicine tracking app built with Flutter.',
    year: '2024',
    stack: ['Flutter', 'Dart'],
  },
  [repo('Nid_System_Online_Portal')]: {
    summary: 'A console-based National ID portal in C++, written as an object-oriented programming exercise.',
    year: '2023',
    stack: ['C++', 'OOP', 'Console'],
  },
};

const normalize = (url = '') => url.trim().replace(/\/+$/, '').toLowerCase();
const byUrl = new Map(Object.entries(caseStudies).map(([url, study]) => [normalize(url), study]));

export function caseStudyFor(project) {
  return byUrl.get(normalize(project.github)) || null;
}

export default caseStudies;
