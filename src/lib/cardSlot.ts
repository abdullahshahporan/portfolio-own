// Where a project card sits in the grid, and so how it enters. The rows take turns between three ways in: the first
// row comes in from the left, the next rises from below, the one after comes in from the right, and so on. Inside a
// row the cards arrive one at a time, left to right. On one column every card is its own row, so the ways alternate.

export type CardWay = 'left' | 'rise' | 'right';

export const CARD_WAYS: readonly CardWay[] = ['left', 'rise', 'right'];

/** Seconds between neighbours in a row. */
export const CARD_STEP = 0.2;

export type CardSlot = { col: number; row: number; way: CardWay; delay: number; narrow: boolean };

export function cardSlot(index: number, columns: number): CardSlot {
  const cols = Math.max(1, Math.floor(columns));
  const i = Math.max(0, Math.floor(index));
  const col = i % cols;
  const row = Math.floor(i / cols);
  return { col, row, way: CARD_WAYS[row % CARD_WAYS.length], delay: col * CARD_STEP, narrow: cols === 1 };
}
