// Sample data for the homepage demos and the research example. Rooms, times and notices are invented. They only
// appear inside views labelled "Interactive concept with sample data" or "Illustrative example", never as
// screenshots or results.

import type { Passage } from '@/lib/sources';

// KUET CSE Automation. Verified from the READMEs: one PostgreSQL database behind the web portal, the Flutter app and
// a TV display for department monitors. The TV on the portal's case study: every room at 10:00, with a lab in Room 205.
export const tvBoard = [
  { room: 'Room 204', state: 'busy', label: 'In use' },
  { room: 'Room 205', state: 'mine', label: 'CSE 3212 lab' },
  { room: 'Lab 2', state: 'free', label: 'Free' },
] as const;

// Research example: one harmless question and two sources. The notice can be changed to disagree.
export const sourceSample = {
  question: 'Where is the AI seminar today?',
  schedule: { source: 'Seminar schedule', text: 'AI seminar today: Room 108.', claim: 'Room 108' } satisfies Passage,
  notice: { source: 'Department notice', text: 'The AI seminar is in Room 108.', claim: 'Room 108' } satisfies Passage,
  changed: { source: 'Department notice', text: 'The AI seminar has moved to Room 310.', claim: 'Room 310' } satisfies Passage,
};
