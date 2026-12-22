'use client';

import { useEffect, useState } from 'react';

/**
 * React Bits Aurora-inspired background tinted forest green.
 * Pure CSS blobs with static gradient fallback; disabled on Save-Data / small screens / reduced-motion.
 */
export function AuroraBackground() {
  const [animate, setAnimate] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const small = window.innerWidth < 640;
    const conn = (navigator as unknown as { connection?: { saveData?: boolean } }).connection;
    const saveData = Boolean(conn?.saveData);
    if (!reduced && !small && !saveData) {
      setAnimate(true);
    }
  }, []);

  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 overflow-hidden bg-topo">
      <div
        className={`absolute -top-24 left-1/4 h-[380px] w-[520px] rounded-full bg-[#166534]/12 blur-[90px] dark:bg-[#22c55e]/15 ${
          animate ? 'aurora-blob' : ''
        }`}
      />
      <div
        className={`absolute top-12 right-1/4 h-[300px] w-[420px] rounded-full bg-[#ca8a04]/10 blur-[100px] dark:bg-[#eab308]/10 ${
          animate ? 'aurora-blob' : ''
        }`}
        style={{ animationDelay: '-6s' }}
      />
    </div>
  );
}
