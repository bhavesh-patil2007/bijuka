'use client';

import { useEffect, useState } from 'react';
import type { SceneIndex } from './sceneData';

interface LiteFallbackProps {
  activeScene?: SceneIndex;
  progress?: number;
}

/**
 * Zero-WebGL CSS/SVG parallax farmland fallback matching Scene 0 (HERO),
 * Scene 1 (SPEAK acoustic rings), and Scene 2 (RETRIEVE arc beams).
 */
export function LiteFallback({ activeScene = 0, progress = 0 }: LiteFallbackProps) {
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

  const hillShift = progress * 24;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden bg-gradient-to-b from-[#e8f2e4] via-[#eef4e9] to-[#dcead5] dark:from-[#07130c] dark:via-[#0b1f13] dark:to-[#0f2919]"
    >
      {/* Subtle sun glow */}
      <div
        className="absolute right-[14%] top-[8%] h-56 w-56 rounded-full bg-[#eab308]/18 blur-[70px] dark:bg-[#22c55e]/14 transition-transform duration-500"
        style={{
          transform: `translate3d(${offset.x * -0.4}px, ${offset.y * -0.3 + hillShift * 0.5}px, 0)`,
        }}
      />

      {/* Scene 1 (SPEAK) SVG concentric voice rings */}
      <div
        className={`absolute inset-0 flex items-center justify-center transition-opacity duration-500 ${
          activeScene === 1 ? 'opacity-100' : 'opacity-0'
        }`}
      >
        <div className="relative flex items-center justify-center">
          <span className="h-56 w-56 rounded-full border-2 border-[#166534]/20 dark:border-[#22c55e]/25" />
          <span className="absolute h-80 w-80 rounded-full border border-[#166534]/15 dark:border-[#22c55e]/20" />
          <span className="absolute h-[26rem] w-[26rem] rounded-full border border-[#166534]/10 dark:border-[#22c55e]/12" />
        </div>
      </div>

      {/* Scene 2 (RETRIEVE) SVG connection lines arc */}
      <svg
        viewBox="0 0 1200 500"
        preserveAspectRatio="none"
        className={`absolute inset-x-0 top-12 h-[60%] w-full transition-opacity duration-500 ${
          activeScene === 2 ? 'opacity-65' : 'opacity-0'
        }`}
      >
        <line x1="600" y1="420" x2="220" y2="170" className="stroke-[#166534]/35 dark:stroke-[#22c55e]/35" strokeWidth="1.5" strokeDasharray="5 5" />
        <line x1="600" y1="420" x2="410" y2="115" className="stroke-[#166534]/35 dark:stroke-[#22c55e]/35" strokeWidth="1.5" strokeDasharray="5 5" />
        <line x1="600" y1="420" x2="600" y2="95" className="stroke-[#166534]/35 dark:stroke-[#22c55e]/35" strokeWidth="1.5" strokeDasharray="5 5" />
        <line x1="600" y1="420" x2="790" y2="115" className="stroke-[#166534]/35 dark:stroke-[#22c55e]/35" strokeWidth="1.5" strokeDasharray="5 5" />
        <line x1="600" y1="420" x2="980" y2="170" className="stroke-[#166534]/35 dark:stroke-[#22c55e]/35" strokeWidth="1.5" strokeDasharray="5 5" />
      </svg>

      {/* Scene 4 (OUTCOME) green / amber fork lines */}
      <svg
        viewBox="0 0 1200 500"
        preserveAspectRatio="none"
        className={`absolute inset-x-0 top-10 h-[65%] w-full transition-opacity duration-500 ${
          activeScene === 4 ? 'opacity-65' : 'opacity-0'
        }`}
      >
        <path
          d="M600,450 C520,330 340,290 220,220"
          fill="none"
          className="stroke-emerald-600/45 dark:stroke-emerald-400/45"
          strokeWidth="2.5"
          strokeDasharray="6 4"
        />
        <path
          d="M600,450 C680,330 860,290 980,220"
          fill="none"
          className="stroke-amber-500/55 dark:stroke-amber-400/55"
          strokeWidth="2.5"
          strokeDasharray="6 4"
        />
      </svg>

      {/* Scene 5 (RULES) 5 feeder lines -> center YAML cube */}
      <svg
        viewBox="0 0 1200 500"
        preserveAspectRatio="none"
        className={`absolute inset-x-0 top-8 h-[68%] w-full transition-opacity duration-500 ${
          activeScene === 5 ? 'opacity-60' : 'opacity-0'
        }`}
      >
        <line x1="260" y1="120" x2="600" y2="250" className="stroke-[#166534]/35 dark:stroke-[#22c55e]/35" strokeWidth="1.5" strokeDasharray="4 4" />
        <line x1="220" y1="250" x2="600" y2="250" className="stroke-[#166534]/35 dark:stroke-[#22c55e]/35" strokeWidth="1.5" strokeDasharray="4 4" />
        <line x1="260" y1="380" x2="600" y2="250" className="stroke-[#166534]/35 dark:stroke-[#22c55e]/35" strokeWidth="1.5" strokeDasharray="4 4" />
        <line x1="600" y1="250" x2="960" y2="150" className="stroke-emerald-600/45" strokeWidth="2" />
        <line x1="600" y1="250" x2="960" y2="250" className="stroke-rose-500/45" strokeWidth="2" />
        <line x1="600" y1="250" x2="960" y2="350" className="stroke-amber-500/45" strokeWidth="2" />
      </svg>

      {/* Scene 6 (TARGETS) 4 silhouette monoliths */}
      <div
        className={`pointer-events-none absolute inset-x-0 bottom-[26%] mx-auto flex max-w-3xl items-end justify-around px-8 transition-opacity duration-500 ${
          activeScene === 6 ? 'opacity-50' : 'opacity-0'
        }`}
      >
        <div className="h-24 w-16 rounded-t-xl bg-[#166534]/20 dark:bg-[#22c55e]/20" />
        <div className="h-36 w-16 rounded-t-xl bg-[#166534]/25 dark:bg-[#22c55e]/25" />
        <div className="h-28 w-16 rounded-t-xl bg-[#166534]/20 dark:bg-[#22c55e]/20" />
        <div className="h-44 w-16 rounded-t-xl bg-[#166534]/30 dark:bg-[#22c55e]/30" />
      </div>

      {/* Terraced SVG farmland hills (3 parallax layers) */}
      <svg
        viewBox="0 0 1440 360"
        preserveAspectRatio="none"
        className="absolute bottom-0 left-0 h-[56%] w-full transition-transform duration-300 ease-out"
        style={{
          transform: `translate3d(${offset.x * -0.35}px, ${offset.y * 0.2 + hillShift * 0.4}px, 0)`,
        }}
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
        style={{
          transform: `translate3d(${offset.x * -0.7}px, ${offset.y * 0.35 + hillShift * 0.7}px, 0)`,
        }}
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
        style={{
          transform: `translate3d(${offset.x * -1.05}px, ${offset.y * 0.5 + hillShift}px, 0)`,
        }}
      >
        <path
          d="M0,85 C280,135 580,40 880,105 C1150,160 1320,70 1440,95 L1440,260 L0,260 Z"
          className="fill-[#2f6e3f]/45 dark:fill-[#0e2d1b]/95"
        />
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
