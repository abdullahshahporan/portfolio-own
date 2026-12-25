'use client';

import { useRef, type KeyboardEvent, type ReactNode } from 'react';

export type Tab<T extends string> = { id: T; label: string };

// WAI-ARIA tabs: one tab stop, arrow keys, Home and End move and select. Panels use `tabPanelProps`.
export function TabList<T extends string>({ label, base, tabs, value, onChange }: {
  label: string; base: string; tabs: readonly Tab<T>[]; value: T; onChange: (id: T) => void;
}) {
  const buttons = useRef<(HTMLButtonElement | null)[]>([]);
  const onKey = (e: KeyboardEvent, i: number) => {
    const last = tabs.length - 1;
    const next = e.key === 'ArrowRight' ? (i === last ? 0 : i + 1)
      : e.key === 'ArrowLeft' ? (i === 0 ? last : i - 1)
        : e.key === 'Home' ? 0 : e.key === 'End' ? last : -1;
    if (next < 0) return;
    e.preventDefault();
    buttons.current[next]?.focus();
    onChange(tabs[next].id);
  };
  return (
    <div role="tablist" aria-label={label} className="seg">
      {tabs.map((t, i) => (
        <button
          key={t.id}
          ref={(b) => { buttons.current[i] = b; }}
          type="button"
          role="tab"
          id={`${base}-tab-${t.id}`}
          aria-selected={value === t.id}
          aria-controls={`${base}-panel-${t.id}`}
          tabIndex={value === t.id ? 0 : -1}
          className="seg-btn"
          onClick={() => onChange(t.id)}
          onKeyDown={(e) => onKey(e, i)}
        >
          {t.label}
        </button>
      ))}
    </div>
  );
}

export function TabPanel({ base, id, value, children, className }: {
  base: string; id: string; value: string; children: ReactNode; className?: string;
}) {
  return (
    <div
      role="tabpanel"
      id={`${base}-panel-${id}`}
      aria-labelledby={`${base}-tab-${id}`}
      hidden={value !== id}
      tabIndex={0}
      className={className}
    >
      {children}
    </div>
  );
}
