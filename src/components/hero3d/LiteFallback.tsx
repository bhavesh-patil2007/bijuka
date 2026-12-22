'use client';

import { useEffect, useState } from 'react';

/**
 * Zero-WebGL CSS/SVG parallax farmland fallback for LITE mode, Save-Data,
 * prefers-reduced-motion, low-memory devices, or user "Skip 3D / Lite mode".
 */
export function LiteFallback() {
  const [offset, setOffset] = useState({ x: 0, y: 0 });

  useEffect(() => {
    if (typeof window === 'undefined') return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const onMove = (e: PointerEvent) => {
      const x = (e.clientX / Math.max(window.innerWidth, 1) - 0.5) * 18;
      const y = (e.clientY / Math.max(window.innerHeight, 1) - 0.5) * 10;
      setOffset({ x, y });
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    return () => window.removeEventListener('pointermove', onMove);
  }, []);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden bg-gradient-to-b from-[#e8f2e4] via-[#eef4e9] to-[#dcead5] dark:from-[#07130c] dark:via-[#0b1f13] dark:to-[#0f2919]"
    >
      {/* Subtle sun glow */}
      <div
        className="absolute right-[14%] top-[8%] h-56 w-56 rounded-full bg-[#eab308]/18 blur-[70px] dark:bg-[#22c55e]/14"
        style={{ transform: `translate3d(${offset.x * -0.4}px, ${offset.y * -0.3}px, 0)` }}
      />

      {/* Terraced SVG farmland hills (3 parallax layers) */}
      <svg
        viewBox="0 0 1440 360"
        preserveAspectRatio="none"
        className="absolute bottom-0 left-0 h-[56%] w-full transition-transform duration-300 ease-out"
        style={{ transform: `translate3d(${offset.x * -0.35}px, ${offset.y * 0.2}px, 0)` }}
      >
        <path
          d="M0,150 C260,80 540,195 820,125 C1090,60 1280,150 1440,105 L1440,360 L0,360 Z"
          className="fill-[#9bc08e]/55 dark:fill-[#143522]/75"
        />
      </svg>

      <svg
        viewBox="0 0 1440 320"
        preserveAspectRatio="none"
        className="absolute bottom-0 left-0 h-[44%] w-full transition-transform duration-300 ease-out"
        style={{ transform: `translate3d(${offset.x * -0.7}px, ${offset.y * 0.35}px, 0)` }}
      >
        <path
          d="M0,115 C310,180 610,55 940,130 C1180,180 1330,90 1440,115 L1440,320 L0,320 Z"
          className="fill-[#5c945c]/50 dark:fill-[#174229]/85"
        />
      </svg>

      <svg
        viewBox="0 0 1440 260"
        preserveAspectRatio="none"
        className="absolute bottom-0 left-0 h-[32%] w-full transition-transform duration-300 ease-out"
        style={{ transform: `translate3d(${offset.x * -1.05}px, ${offset.y * 0.5}px, 0)` }}
      >
        <path
          d="M0,85 C280,135 580,40 880,105 C1150,160 1320,70 1440,95 L1440,260 L0,260 Z"
          className="fill-[#2f6e3f]/45 dark:fill-[#0e2d1b]/95"
        />
        {/* Subtle contour furrow lines */}
        <path
          d="M0,140 C320,175 680,95 1020,148 C1220,175 1350,130 1440,140"
          fill="none"
          strokeWidth="1.5"
          className="stroke-[#f6f8f4]/40 dark:stroke-[#22c55e]/20"
        />
        <path
          d="M0,190 C360,225 700,155 1040,198 C1240,220 1360,185 1440,190"
          fill="none"
          strokeWidth="1.5"
          className="stroke-[#d4a93a]/40 dark:stroke-[#22c55e]/15"
        />
      </svg>
    </div>
  );
}
