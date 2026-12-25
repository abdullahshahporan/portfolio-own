// The homepage's two featured stories and the research example.
// Rooms, times and passages below are invented sample data. They only ever appear inside screens and diagrams
// labelled "Concept screen, sample data" or "Illustrative example", never as screenshots or results.

import type { Passage } from '@/lib/sources';

// KUET CSE Automation. Verified from the READMEs: one PostgreSQL database behind the web portal, the Flutter app
// and a TV display for department monitors; the routine builder blocks double-booked rooms.
export const routineSample = {
  course: 'CSE 3212 lab',
  day: 'Tuesday',
  time: '10:00',
  times: ['09:00', '10:00', '11:00'],
  rooms: [
    { id: 'r204', name: 'Room 204' },
    { id: 'r205', name: 'Room 205' },
    { id: 'lab2', name: 'Lab 2' },
  ],
  booked: ['r204@09:00', 'r204@10:00', 'r205@11:00', 'lab2@10:00', 'lab2@11:00'],
} as const;

// S++ compiler. The program is the README's example. The tree uses the node kinds in include/common.h, and the
// output follows src/interpreter.c, where dekhao writes a string with "%s\n" and an integer with "%d\n", after
// main.c's "[Phase 3] Executing program..." line. Traced by reading the source, not by running it here.
export const sppTrace = {
  call: 'add(x, y)',
  inputs: [
    { name: 'a', from: 'x', value: 10 },
    { name: 'b', from: 'y', value: 20 },
  ],
  result: 30,
  output: ['[Phase 3] Executing program...', 'Sum =', '30'],
} as const;

// Research teaser: one harmless question, two passages, with and without a conflict.
export const sourceSample = {
  question: 'Which room is the AI seminar in?',
  consistent: [
    { source: 'Department notice', text: 'The AI seminar is in Room 108.', claim: 'Room 108' },
    { source: 'Seminar schedule', text: 'AI seminar, Thursday: Room 108.', claim: 'Room 108' },
  ] satisfies Passage[],
  conflicting: [
    { source: 'Department notice', text: 'The AI seminar is in Room 108.', claim: 'Room 108' },
    { source: 'Unverified post', text: 'The AI seminar has moved to Room 310.', claim: 'Room 310' },
  ] satisfies Passage[],
};
