'use client';

import { MotionIcon } from '@/components/ui/Icons';
import { useMotionPref } from './MotionPreference';

export function MotionToggle({ withLabel = false }: { withLabel?: boolean }) {
  const { userOff, toggle } = useMotionPref();
  return (
    <button
      type="button"
      onClick={toggle}
      aria-pressed={userOff}
      className={withLabel ? 'btn btn-ghost' : 'icon-btn'}
      aria-label={withLabel ? undefined : 'Reduce motion'}
      title="Reduce motion"
    >
      <MotionIcon width={20} height={20} />
      {withLabel && <span>{userOff ? 'Motion reduced' : 'Reduce motion'}</span>}
    </button>
  );
}
