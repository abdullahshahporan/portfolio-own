'use client';

import { useSyncExternalStore } from 'react';

// Whether the robot is shown. Stored in localStorage so a visitor who hides it keeps it hidden.
export const ROBOT_KEY = 'robot';
const listeners = new Set<() => void>();
// Fallback when storage is blocked, so the hide button still works for the current visit.
let shownThisVisit: boolean | null = null;

const read = () => {
  try { return localStorage.getItem(ROBOT_KEY) !== 'off'; } catch { return true; }
};

export function setRobotShown(shown: boolean) {
  try { localStorage.setItem(ROBOT_KEY, shown ? 'on' : 'off'); } catch { /* storage blocked: applies this visit only */ }
  shownThisVisit = shown;
  listeners.forEach((cb) => cb());
}

const snapshot = () => shownThisVisit ?? read();
const subscribe = (cb: () => void) => { listeners.add(cb); return () => { listeners.delete(cb); }; };

/** False on the server and during hydration, so the robot only ever appears on the client. */
export const useRobotShown = () => useSyncExternalStore(subscribe, snapshot, () => false);
