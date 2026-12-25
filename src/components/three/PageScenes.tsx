'use client';

import dynamic from 'next/dynamic';
import { LazyScene } from './LazyScene';

// A client wrapper so a server component can place the scene; the canvas module is its own lazy chunk.
const About = dynamic(() => import('./AboutCanvas'), { ssr: false });

export const AboutScene = ({ className }: { className?: string }) => <LazyScene Scene={About} className={className} />;
