'use client';

import Lenis from 'lenis';
import { useEffect } from 'react';
import { useMotionPref } from '@/components/layout/MotionPreference';
import { gsap, ScrollTrigger } from '@/lib/gsap';

// Lenis smooths wheel and trackpad scrolling and drives it from GSAP's ticker, so ScrollTrigger reads the same
// position on every frame. Touch keeps the phone's own scrolling. In-page links go through Lenis too, and it honours
// the header's scroll padding. Scroll areas inside the page (Byte's panel, the chapter list) scroll on their own.
// Under reduced motion there is no Lenis: the page scrolls natively and jumps to links.
export function SmoothScroll() {
  const { reduced } = useMotionPref();

  useEffect(() => {
    // When the page grows or shrinks (the project list opening, fonts, images), the scroll positions are measured again.
    let timer = 0;
    const resize = new ResizeObserver(() => {
      clearTimeout(timer);
      timer = window.setTimeout(() => ScrollTrigger.refresh(), 150);
    });
    resize.observe(document.body);
    if (reduced) {
      return () => { resize.disconnect(); clearTimeout(timer); };
    }

    const lenis = new Lenis({ anchors: true, allowNestedScroll: true, stopInertiaOnNavigate: true, lerp: 0.11 });
    lenis.on('scroll', ScrollTrigger.update);
    const tick = (time: number) => lenis.raf(time * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);
    return () => {
      gsap.ticker.remove(tick);
      lenis.destroy();
      resize.disconnect();
      clearTimeout(timer);
    };
  }, [reduced]);

  return null;
}
