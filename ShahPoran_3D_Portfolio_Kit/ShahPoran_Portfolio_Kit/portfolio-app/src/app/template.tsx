'use client';

import { motion } from 'motion/react';
import { useEffect, useState, type ReactNode } from 'react';

// Route transition: 300 ms fade and small rise on client-side navigations only. The server render and the
// first client render never start hidden, so the page paints before JavaScript runs.
let navigated = false;

export default function Template({ children }: { children: ReactNode }) {
  const [animate] = useState(() => typeof window !== 'undefined' && navigated);
  useEffect(() => { navigated = true; }, []);
  return (
    <motion.div
      initial={animate ? { opacity: 0, y: 8 } : false}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  );
}
