'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import type { ComponentProps } from 'react';

type Props = Omit<ComponentProps<'a'>, 'href'> & { id: string };

/**
 * A link to a homepage section. On the homepage it is a plain in-page link, so the browser scrolls smoothly (or
 * jumps, under reduced motion); on any other page it navigates to the homepage at that section.
 */
export function SectionLink({ id, ...rest }: Props) {
  const pathname = usePathname();
  return pathname === '/' ? <a href={`#${id}`} {...rest} /> : <Link href={`/#${id}`} {...rest} />;
}
