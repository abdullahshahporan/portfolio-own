'use client';

import dynamic from 'next/dynamic';
import { LazyScene } from './LazyScene';

// Client wrappers so server pages can place a scene; each canvas module is its own lazy chunk.
const Research = dynamic(() => import('./ResearchCanvas'), { ssr: false });
const About = dynamic(() => import('./AboutCanvas'), { ssr: false });
const Contact = dynamic(() => import('./ContactCanvas'), { ssr: false });

export const ResearchScene = ({ className }: { className?: string }) => <LazyScene Scene={Research} className={className} />;
export const AboutScene = ({ className }: { className?: string }) => <LazyScene Scene={About} className={className} />;
export const ContactScene = ({ className }: { className?: string }) => <LazyScene Scene={Contact} className={className} media="(min-width: 1024px)" />;
