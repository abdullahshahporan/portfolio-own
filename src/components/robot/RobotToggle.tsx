'use client';

import { RobotIcon } from '@/components/ui/Icons';
import { setRobotShown, useRobotShown } from './robotStore';

/** Footer control to bring the robot back after it was hidden, or hide it. */
export function RobotToggle() {
  const shown = useRobotShown();
  return (
    <button type="button" className="btn btn-ghost" aria-pressed={shown} onClick={() => setRobotShown(!shown)}>
      <RobotIcon width={20} height={20} />
      <span>Show robot</span>
    </button>
  );
}
