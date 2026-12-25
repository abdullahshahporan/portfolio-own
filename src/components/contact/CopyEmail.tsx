'use client';

import { useEffect, useRef, useState } from 'react';
import { CheckIcon, CopyIcon } from '@/components/ui/Icons';

// Copies the address to the clipboard and says so, visibly and to screen readers. If the clipboard is blocked,
// it says that too and shows the address to copy by hand.
export function CopyEmail({ email, className = 'btn btn-ghost' }: { email: string; className?: string }) {
  const [state, setState] = useState<'idle' | 'copied' | 'failed'>('idle');
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);

  const copy = async () => {
    clearTimeout(timer.current);
    try {
      await navigator.clipboard.writeText(email);
      setState('copied');
    } catch {
      setState('failed');
    }
    timer.current = setTimeout(() => setState('idle'), 4000);
  };

  return (
    <span className="inline-flex flex-wrap items-center gap-3">
      <button type="button" className={className} onClick={copy}>
        {state === 'copied' ? <CheckIcon /> : <CopyIcon />}
        {state === 'copied' ? 'Copied' : 'Copy address'}
      </button>
      <span role="status" className={state === 'failed' ? 'text-sm muted' : 'sr-only'}>
        {state === 'copied' ? `Copied ${email} to the clipboard.` : state === 'failed' ? `Copy blocked. The address is ${email}.` : ''}
      </span>
    </span>
  );
}
