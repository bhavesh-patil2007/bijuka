'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  Mic,
  ArrowRight,
  ShieldCheck,
  CheckCircle2,
  AlertTriangle,
  ExternalLink,
  Layers,
  ZapOff,
  Calendar,
  Volume2,
  Box,
  UserCheck,
  FileText,
} from 'lucide-react';
import { useApp } from '@/components/AppProvider';
import { UI_COPY, type Language } from '@/lib/i18n';
import {
  detectQualityTier,
  TIER_STORAGE_KEY,
  type QualityReport,
} from '@/lib/qualityTier';
import { HeroPhotoBackground } from '@/components/hero3d/HeroPhotoBackground';
import { VerifyDiagram2D } from '@/components/hero3d/VerifyDiagram2D';
import {
  SCENE_CAPTIONS,
  SOURCE_NODES,
  type SceneIndex,
  type VerifySimulation,
} from '@/components/hero3d/sceneData';

// Lazy-loaded AFTER first paint so hero photo + CSS paint immediately as LCP
const HeroAtmosphere = dynamic(() => import('@/components/hero3d/HeroAtmosphere'), {
  ssr: false,
});

// Loaded strictly on HIGH tier only — MEDIUM and LITE never download Three.js
const GrassWindShader = dynamic(() => import('@/components/hero3d/GrassWindShader'), {
  ssr: false,
});

const ROTATING_PLACEHOLDERS: Record<Language, string[]> = {
  en: [
    'Ask about PM-KISAN, KCC, PMFBY...',
    'PM-KISAN instalment delayed?',
    'KCC limit: ₹3L or ₹5L?',
    'How to report PMFBY loss?',
  ],
  hi: [
    'PM-KISAN, KCC, PMFBY पूछें...',
    'पीएम-किसान किस्त क्यों रुकी?',
    'KCC सीमा: ₹3 लाख या ₹5 लाख?',
    'PMFBY फसल नुकसान सूचना?',
  ],
  mr: [
    'PM-KISAN, KCC, PMFBY विचारा...',
    'पीएम-किसान हप्ता का थांबला?',
    'KCC मर्यादा: ₹3 लाख की ₹5 लाख?',
    'PMFBY नुकसान नोंद कशी?',
  ],
};

const FLOATING_CITATIONS = [
  {
    id: 'pm-kisan',
    title: 'pmkisan.gov.in',
    date: '2020-03-29',
    badge: 'STALE',
    note: {
      en: 'e-KYC · Land Seeding · DBT',
      hi: 'e-KYC · भूमि सीडिंग · DBT',
      mr: 'e-KYC · जमीन नोंद · DBT',
    },
    pos: 'lg:-top-4 lg:right-2',
    badgeClass: 'bg-amber-500/20 text-amber-200 border-amber-400/50',
  },
  {
    id: 'kcc',
    title: 'RBI/2025-26/193 · PIB',
    date: '2026-03-11',
    badge: 'CON-001',
    note: {
      en: 'INR 3L vs INR 5L conflict shown',
      hi: '₹3 लाख बनाम ₹5 लाख विरोधाभास',
      mr: '₹3 लाख विरुद्ध ₹5 लाख विरोधाभास',
    },
    pos: 'lg:top-1/2 lg:-translate-y-1/2 lg:-left-8',
    badgeClass: 'bg-orange-500/20 text-orange-200 border-orange-400/50',
  },
  {
    id: 'pmfby',
    title: 'pmfby.gov.in',
    date: '2024-11-06',
    badge: 'VERIFIED',
    note: {
      en: 'Report crop loss within 72h',
      hi: '72 घंटे में फसल नुकसान की सूचना दें',
      mr: '72 तासांत पीक नुकसानाची नोंद करा',
    },
    pos: 'lg:-bottom-4 lg:right-2',
    badgeClass: 'bg-emerald-500/20 text-emerald-200 border-emerald-400/50',
  },
];

export function HeroSection() {
  const { lang } = useApp();
  const router = useRouter();
  const stageRef = useRef<HTMLDivElement>(null);
  const progressRef = useRef(0);
  const lowFpsSinceRef = useRef<number | null>(null);
  const dismissedLiteRef = useRef(false);

  const [heroQuery, setHeroQuery] = useState('');
  const [placeholderIdx, setPlaceholderIdx] = useState(0);
  const [placeholderFading, setPlaceholderFading] = useState(false);

  const [report, setReport] = useState<QualityReport | null>(null);
  const [effectsReady, setEffectsReady] = useState(false);
  const [showDebug, setShowDebug] = useState(false);
  const [debugStats, setDebugStats] = useState<{ drawCalls: number; triangles: number; fps: number }>({
    drawCalls: 0,
    triangles: 0,
    fps: 0,
  });
  const [contextLost, setContextLost] = useState(false);
  const [parallax, setParallax] = useState({ x: 0, y: 0 });
  const [activeScene, setActiveScene] = useState<SceneIndex>(0);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [activeSourceId, setActiveSourceId] = useState<string>(SOURCE_NODES[0].id);
  const [verifyMode, setVerifyMode] = useState<VerifySimulation>('pass');
  const [showLiteSuggestion, setShowLiteSuggestion] = useState(false);
  const [dismissedLiteSuggestion, setDismissedLiteSuggestion] = useState(false);

  useEffect(() => {
    dismissedLiteRef.current = dismissedLiteSuggestion;
  }, [dismissedLiteSuggestion]);

  // Detect tier & ?debug=1 after mount; defer particle/shader chunks until after first paint
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const debugFlag = params.get('debug') === '1';

    const id = window.setTimeout(() => {
      setShowDebug(debugFlag);
      setReport(detectQualityTier());
    }, 0);

    const idleId = window.setTimeout(() => {
      setEffectsReady(true);
    }, 180);

    return () => {
      window.clearTimeout(id);
      window.clearTimeout(idleId);
    };
  }, []);

  // Rotate input placeholder smoothly when empty
  useEffect(() => {
    if (heroQuery.trim()) return;
    const list = ROTATING_PLACEHOLDERS[lang];
    let fadeTimer = 0;
    const interval = window.setInterval(() => {
      setPlaceholderFading(true);
      fadeTimer = window.setTimeout(() => {
        setPlaceholderIdx((prev) => (prev + 1) % list.length);
        setPlaceholderFading(false);
      }, 220);
    }, 3600);
    return () => {
      window.clearInterval(interval);
      window.clearTimeout(fadeTimer);
    };
  }, [lang, heroQuery]);

  // Reset low-FPS timer when tab becomes hidden
  useEffect(() => {
    const onVis = () => {
      if (document.hidden) lowFpsSinceRef.current = null;
    };
    document.addEventListener('visibilitychange', onVis);
    return () => document.removeEventListener('visibilitychange', onVis);
  }, []);

  // Scroll-scrubbed progress (0 -> 1 across 7 scenes)
  useEffect(() => {
    const onScroll = () => {
      const el = stageRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const totalScrollable = Math.max(el.offsetHeight - window.innerHeight, 1);
      const p = Math.min(1, Math.max(0, -rect.top / totalScrollable));
      progressRef.current = p;
      setScrollProgress(p);
      const scene: SceneIndex =
        p < 1 / 7 ? 0 : p < 2 / 7 ? 1 : p < 3 / 7 ? 2 : p < 4 / 7 ? 3 : p < 5 / 7 ? 4 : p < 6 / 7 ? 5 : 6;
      setActiveScene((prev) => (prev === scene ? prev : scene));
    };

    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, []);

  const isEnhanced = Boolean(report && report.tier !== 'LITE' && !report.reducedMotion);
  const useWindShader = Boolean(
    effectsReady && report?.tier === 'HIGH' && !report.reducedMotion && !contextLost
  );
  const useParticles = Boolean(effectsReady && isEnhanced);

  // Pointer parallax (max 12px shift, disabled on LITE and prefers-reduced-motion)
  useEffect(() => {
    if (!isEnhanced) return;
    const onMove = (e: PointerEvent) => {
      const x = (e.clientX / Math.max(window.innerWidth, 1) - 0.5) * 24; // -12..+12px
      const y = (e.clientY / Math.max(window.innerHeight, 1) - 0.5) * 16; // -8..+8px
      setParallax({ x, y });
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    return () => window.removeEventListener('pointermove', onMove);
  }, [isEnhanced]);

  const scrollToScene = (scene: SceneIndex) => {
    const el = stageRef.current;
    if (!el) return;
    if (scene === 0) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    const headerOffset = 68;
    const totalScrollable = Math.max(el.offsetHeight - (window.innerHeight - headerOffset), 1);
    const targets: Record<SceneIndex, number> = {
      0: 0,
      1: 0.21,
      2: 0.36,
      3: 0.52,
      4: 0.67,
      5: 0.82,
      6: 0.97,
    };
    const top = Math.max(0, el.offsetTop - headerOffset + totalScrollable * targets[scene]);
    window.scrollTo({ top, behavior: 'smooth' });
  };

  const handleFpsSample = useCallback((fps: number) => {
    setDebugStats((prev) => ({ ...prev, fps }));
    if (dismissedLiteRef.current) return;
    if (fps > 0 && fps < 30) {
      if (lowFpsSinceRef.current === null) {
        lowFpsSinceRef.current = performance.now();
      } else if (performance.now() - lowFpsSinceRef.current >= 3000) {
        setShowLiteSuggestion(true);
      }
    } else if (fps >= 30) {
      lowFpsSinceRef.current = null;
    }
  }, []);

  const handleShaderStats = useCallback(
    (s: { drawCalls: number; triangles: number; fps: number }) => {
      setDebugStats(s);
      handleFpsSample(s.fps);
    },
    [handleFpsSample]
  );

  const handleContextLost = useCallback(() => {
    setContextLost(true);
    setShowLiteSuggestion(false);
    lowFpsSinceRef.current = null;
  }, []);

  const handleToggleLite = () => {
    if (!report) return;
    lowFpsSinceRef.current = null;
    setShowLiteSuggestion(false);
    if (report.tier === 'LITE' && report.overridden) {
      window.localStorage.removeItem(TIER_STORAGE_KEY);
      setContextLost(false);
      setDismissedLiteSuggestion(false);
      setReport(detectQualityTier());
    } else {
      window.localStorage.setItem(TIER_STORAGE_KEY, 'LITE');
      setParallax({ x: 0, y: 0 });
      setReport({
        ...report,
        tier: 'LITE',
        reasons: ['user_override_lite'],
        overridden: true,
      });
    }
  };

  const handleHeroSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const q = heroQuery.trim();
    router.push(q ? `/copilot?q=${encodeURIComponent(q)}` : '/copilot');
  };

  const copilotHref = heroQuery.trim()
    ? `/copilot?q=${encodeURIComponent(heroQuery.trim())}`
    : '/copilot';

  const activeTierLabel = contextLost
    ? 'LITE (fallback)'
    : report?.tier === 'HIGH'
    ? '3D · HIGH'
    : report?.tier === 'MEDIUM'
    ? '3D · MEDIUM'
    : 'LITE MODE';

  const activeSource = SOURCE_NODES.find((s) => s.id === activeSourceId) || SOURCE_NODES[0];

  // Dolly-in transform & darkening scrim across scroll (0 -> 1)
  const dollyScale = isEnhanced ? 1 + scrollProgress * 0.14 : 1;
  const dollyY = isEnhanced ? -scrollProgress * 28 : 0;
  const photoPx = isEnhanced ? parallax.x : 0;
  const photoPy = isEnhanced ? parallax.y : 0;
  // Crossfade to darker forest-green tint for Scenes 1-6 so text never sits over bright grass
  const scrollDarkenOpacity = Math.min(0.82, Math.max(0, (scrollProgress - 0.04) * 3.8));

  const currentPlaceholder =
    ROTATING_PLACEHOLDERS[lang][placeholderIdx % ROTATING_PLACEHOLDERS[lang].length];

  return (
    <div ref={stageRef} className="relative h-[600vh] w-full border-b border-[var(--border)] bg-[#06130b]">
      <div className="sticky top-[68px] h-[calc(100svh-68px)] w-full overflow-hidden bg-[#06130b]">
        {/* Layer A: Full-bleed golden-hour meadow photo with breathing scale + eased pointer parallax + dolly-in */}
        <div
          className="absolute -inset-4 transition-transform duration-500 ease-out will-change-transform"
          style={{
            transform: `translate3d(${photoPx.toFixed(1)}px, ${(photoPy + dollyY).toFixed(1)}px, 0) scale(${dollyScale.toFixed(3)})`,
          }}
        >
          <HeroPhotoBackground animated={isEnhanced} />

          {/* Layer D (HIGH tier only): subtle wind-sway UV shader masked to bottom 40% grass */}
          {useWindShader && (
            <GrassWindShader
              imageUrl="/images/hero-grass.jpg"
              onStats={handleShaderStats}
              onContextLost={handleContextLost}
            />
          )}
        </div>

        {/* Layer B: Two soft, slow-drifting mist gradients in the dark sky area */}
        {isEnhanced && (
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
            <div
              className="hero-mist-a absolute -left-24 top-0 h-[55%] w-[65%] rounded-full"
              style={{
                background:
                  'radial-gradient(ellipse at center, rgba(167, 243, 208, 0.14) 0%, rgba(22, 101, 52, 0.06) 45%, transparent 72%)',
              }}
            />
            <div
              className="hero-mist-b absolute -right-24 top-[6%] h-[50%] w-[60%] rounded-full"
              style={{
                background:
                  'radial-gradient(ellipse at center, rgba(254, 243, 199, 0.10) 0%, rgba(20, 83, 45, 0.05) 45%, transparent 72%)',
              }}
            />
          </div>
        )}

        {/* Layer C: Lightweight 2D Canvas bokeh pollen / firefly particles */}
        {useParticles && (
          <HeroAtmosphere
            count={report?.tier === 'HIGH' ? 64 : 42}
            onFps={useWindShader ? undefined : handleFpsSample}
          />
        )}

        {/* Readability overlays: left-to-right dark green gradient + top vignette (keeps vivid grass at bottom!) */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'linear-gradient(100deg, rgba(4, 15, 9, 0.84) 0%, rgba(6, 22, 13, 0.62) 44%, rgba(6, 22, 13, 0.18) 78%, rgba(6, 22, 13, 0.10) 100%)',
          }}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'linear-gradient(180deg, rgba(4, 14, 8, 0.72) 0%, rgba(4, 14, 8, 0.18) 38%, rgba(4, 14, 8, 0.0) 68%, rgba(4, 14, 8, 0.30) 100%)',
          }}
        />

        {/* Scroll-driven darkening crossfade so Scenes 1–6 sit cleanly on a dark misty backdrop */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[#05120a] transition-opacity duration-200"
          style={{ opacity: scrollDarkenOpacity }}
        />

        {/* Production-hidden debug badge (visible ONLY with ?debug=1) */}
        {showDebug && (
          <div className="absolute left-4 top-3 z-40">
            <span
              data-testid="tier-badge"
              className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/40 bg-[#07160e]/85 px-2.5 py-1 font-mono text-[10px] font-semibold text-emerald-100 backdrop-blur-md sm:text-[11px]"
              title={report ? `Reasons: ${report.reasons.join(', ')}` : 'Detecting quality tier'}
            >
              <Layers className="h-3 w-3 shrink-0 text-emerald-400" />
              <span>
                {activeTierLabel}
                {useWindShader
                  ? ` · ${debugStats.drawCalls} dc · ${debugStats.triangles} tris · ${debugStats.fps} fps`
                  : debugStats.fps > 0
                  ? ` · ${debugStats.fps} fps`
                  : ''}
              </span>
            </span>
          </div>
        )}

        {/* Low-FPS suggestion banner (shown if FPS stays < 30 for 3 consecutive seconds) */}
        {showLiteSuggestion && isEnhanced && (
          <div
            role="status"
            aria-live="polite"
            data-testid="low-fps-banner"
            className="absolute left-1/2 top-4 z-50 flex w-[calc(100%-2rem)] max-w-[600px] -translate-x-1/2 flex-wrap items-center justify-between gap-2 rounded-2xl border border-amber-400/70 bg-[#0a1d13]/95 px-3.5 py-2.5 text-xs text-white shadow-lg backdrop-blur-md"
          >
            <div className="flex items-center gap-2">
              <AlertTriangle className="h-4 w-4 shrink-0 text-amber-400" />
              <span>
                Frame rate is below 30 fps{debugStats.fps > 0 ? ` (${debugStats.fps} fps)` : ''}.
              </span>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleToggleLite}
                className="inline-flex min-h-[32px] items-center gap-1.5 rounded-xl bg-emerald-500 px-3 py-1 text-[11px] font-bold text-[#05120a] transition-colors hover:bg-emerald-400"
              >
                <ZapOff className="h-3.5 w-3.5" />
                Switch to Lite mode
              </button>
              <button
                type="button"
                onClick={() => {
                  setDismissedLiteSuggestion(true);
                  setShowLiteSuggestion(false);
                  lowFpsSinceRef.current = null;
                }}
                className="inline-flex min-h-[32px] items-center rounded-xl border border-white/25 px-2.5 py-1 text-[11px] font-semibold text-white/80 hover:border-white/50 hover:text-white"
              >
                Dismiss
              </button>
            </div>
          </div>
        )}

        {/* Side Progress Rail (00 HOME .. 06 TARGETS) */}
        <aside
          aria-label="Scene progress"
          className="fixed right-3 top-1/2 z-40 hidden -translate-y-1/2 flex-col items-end gap-3 md:flex lg:right-5"
        >
          <div className="relative flex flex-col items-end gap-4 rounded-2xl border border-white/15 bg-[#07160e]/65 px-2.5 py-3 backdrop-blur-xl shadow-md">
            <div
              aria-hidden="true"
              className="absolute right-[15px] top-6 bottom-6 w-[2px] rounded-full bg-white/15"
            >
              <div
                className="w-full rounded-full bg-emerald-400 transition-all duration-150"
                style={{ height: `${Math.round(scrollProgress * 100)}%` }}
              />
            </div>

            {([0, 1, 2, 3, 4, 5, 6] as SceneIndex[]).map((idx) => {
              const info = SCENE_CAPTIONS.rail[idx];
              const isActive = activeScene === idx;
              return (
                <button
                  key={idx}
                  type="button"
                  onClick={() => scrollToScene(idx)}
                  aria-current={isActive ? 'step' : undefined}
                  className="relative z-10 flex items-center gap-2 text-[11px] font-bold transition-colors"
                >
                  <span
                    className={`transition-colors ${
                      isActive ? 'text-emerald-300' : 'text-white/55 hover:text-white/85'
                    }`}
                  >
                    {info[lang]}
                  </span>
                  <span
                    className={`flex h-3 w-3 items-center justify-center rounded-full border-2 transition-all ${
                      isActive
                        ? 'scale-125 border-emerald-400 bg-emerald-400'
                        : 'border-white/35 bg-[#07160e]'
                    }`}
                  />
                </button>
              );
            })}
          </div>
        </aside>

        {/* Mobile compact scene stepper pill */}
        <div className="relative z-30 mx-auto flex max-w-[1200px] flex-nowrap items-center gap-1.5 overflow-x-auto px-4 pt-2.5 md:hidden">
          {([0, 1, 2, 3, 4, 5, 6] as SceneIndex[]).map((idx) => {
            const info = SCENE_CAPTIONS.rail[idx];
            const isActive = activeScene === idx;
            return (
              <button
                key={idx}
                type="button"
                onClick={() => scrollToScene(idx)}
                className={`shrink-0 rounded-full border px-2.5 py-1 text-[10px] font-bold transition-colors whitespace-nowrap backdrop-blur-md ${
                  isActive
                    ? 'border-emerald-400 bg-emerald-500 text-[#05120a]'
                    : 'border-white/20 bg-[#07160e]/65 text-white/80'
                }`}
              >
                {info.code} · {info[lang]}
              </button>
            );
          })}
        </div>

        {/* Scene layers inside sticky viewport */}
        <div className="relative z-10 mx-auto flex h-[calc(100%-48px)] max-w-[1200px] items-center px-4 md:h-full md:pr-28">
          {/* SCENE 0: HERO — starts ~12-16vh below navbar, vertically balanced inside 100svh */}
          <div
            aria-hidden={activeScene !== 0}
            className={`absolute inset-x-4 top-[11vh] grid items-center gap-8 transition-all duration-500 ease-out sm:top-[13vh] lg:inset-x-4 lg:top-1/2 lg:-translate-y-1/2 lg:grid-cols-12 lg:gap-10 ${
              activeScene === 0
                ? 'pointer-events-auto opacity-100'
                : 'pointer-events-none -translate-y-10 opacity-0'
            }`}
          >
            <div className="space-y-4 sm:space-y-5 lg:col-span-6">
              {/* Single trust badge pill (duplicate row below input removed) */}
              <div className="inline-flex items-center gap-2 rounded-full border border-emerald-400/35 bg-[#07160e]/70 px-3.5 py-1.5 text-[11px] font-semibold text-emerald-200 backdrop-blur-md sm:text-xs">
                <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-emerald-400" />
                <span>{UI_COPY.hero.badge[lang]}</span>
              </div>

              <h1 className="font-[family-name:var(--font-display)] text-3xl font-bold leading-[1.18] tracking-tight text-white drop-shadow-[0_2px_16px_rgba(0,0,0,0.45)] sm:text-5xl lg:text-[3.4rem]">
                {UI_COPY.hero.title[lang]}
              </h1>

              <p className="max-w-xl text-sm leading-relaxed text-emerald-50/90 sm:text-base lg:text-lg">
                {UI_COPY.hero.subtitle[lang]}
              </p>

              {/* Hero question input with rotating non-truncating placeholder -> /copilot?q= */}
              <form
                onSubmit={handleHeroSubmit}
                className="flex max-w-xl items-center gap-2 rounded-2xl border border-white/25 bg-[#07160e]/75 p-1.5 shadow-[0_12px_40px_-10px_rgba(0,0,0,0.55)] backdrop-blur-xl focus-within:border-emerald-400"
              >
                <label htmlFor="hero-question-input" className="sr-only">
                  {currentPlaceholder}
                </label>
                <input
                  id="hero-question-input"
                  type="text"
                  value={heroQuery}
                  onChange={(e) => setHeroQuery(e.target.value)}
                  placeholder={currentPlaceholder}
                  className={`min-w-0 flex-1 bg-transparent px-3 py-2 text-sm text-white transition-opacity duration-200 placeholder:text-emerald-100/70 focus:outline-none ${
                    placeholderFading ? 'placeholder:opacity-0' : 'placeholder:opacity-100'
                  }`}
                />
                <Link
                  href={copilotHref}
                  aria-label="Open voice Copilot"
                  className="inline-flex h-[42px] w-[42px] shrink-0 items-center justify-center rounded-xl border border-emerald-400/35 bg-emerald-500/15 text-emerald-300 transition-colors hover:bg-emerald-500/25 lg:hidden"
                >
                  <Mic className="h-4 w-4" />
                </Link>
                <button
                  type="submit"
                  className="inline-flex min-h-[42px] shrink-0 items-center justify-center gap-1.5 rounded-xl bg-emerald-500 px-4 text-xs font-bold text-[#05120a] shadow-sm transition-colors hover:bg-emerald-400 sm:text-sm"
                >
                  {UI_COPY.actions.send[lang]}
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </form>
            </div>

            {/* Right column: Mic orb + glassmorphic floating citation cards positioned over mist/grass */}
            <div className="relative hidden min-h-[410px] items-center justify-center lg:col-span-6 lg:flex">
              <div
                className="relative flex items-center justify-center transition-transform duration-300 ease-out"
                style={{ transform: `translate3d(${photoPx * 0.35}px, ${photoPy * 0.35}px, 0)` }}
              >
                <span
                  aria-hidden="true"
                  className={`absolute h-44 w-44 rounded-full border border-emerald-300/25 ${
                    isEnhanced ? 'animate-ping [animation-duration:3.4s]' : ''
                  }`}
                />
                <span aria-hidden="true" className="absolute h-36 w-36 rounded-full border border-emerald-300/35" />
                <span aria-hidden="true" className="absolute h-28 w-28 rounded-full bg-emerald-400/15 backdrop-blur-sm" />
                <Link
                  href={copilotHref}
                  aria-label="Open voice Copilot"
                  className="relative z-10 flex h-20 w-20 items-center justify-center rounded-full bg-emerald-500 text-[#05120a] shadow-[0_14px_40px_-8px_rgba(34,197,94,0.55)] transition-transform hover:scale-105 hover:bg-emerald-400"
                >
                  <Mic className="h-8 w-8" />
                </Link>
              </div>

              {FLOATING_CITATIONS.map((c, idx) => (
                <div
                  key={c.id}
                  className={`absolute ${c.pos} w-[264px] rounded-2xl border border-white/18 bg-[#07160e]/68 p-3.5 shadow-[0_14px_36px_-10px_rgba(0,0,0,0.5)] backdrop-blur-xl transition-transform duration-300 ease-out`}
                  style={{
                    transform: `translate3d(${photoPx * (idx === 1 ? -0.35 : 0.4)}px, ${
                      photoPy * (idx === 0 ? -0.35 : 0.4)
                    }px, 0)`,
                  }}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1 whitespace-nowrap text-xs font-bold text-white">
                      {c.title}
                      <ExternalLink className="h-3 w-3 shrink-0 text-emerald-400" />
                    </span>
                    <span
                      className={`inline-flex shrink-0 whitespace-nowrap items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-bold ${c.badgeClass}`}
                    >
                      {c.badge === 'VERIFIED' ? (
                        <CheckCircle2 className="h-2.5 w-2.5" />
                      ) : (
                        <AlertTriangle className="h-2.5 w-2.5" />
                      )}
                      {c.badge}
                    </span>
                  </div>
                  <p className="mt-1.5 text-[11px] text-emerald-50/85">{c.note[lang]}</p>
                  <div className="mt-1 font-mono text-[10px] text-emerald-200/70">
                    {lang === 'hi'
                      ? `उदाहरण तिथि: ${c.date}`
                      : lang === 'mr'
                      ? `नमुना तारीख: ${c.date}`
                      : `Sample date: ${c.date} (illustrative)`}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* SCENE 1: SPEAK */}
          <div
            aria-hidden={activeScene !== 1}
            className={`absolute inset-x-4 mx-auto max-w-2xl text-center transition-all duration-500 ease-out ${
              activeScene === 1
                ? 'pointer-events-auto translate-y-0 opacity-100'
                : activeScene < 1
                ? 'pointer-events-none translate-y-10 opacity-0'
                : 'pointer-events-none -translate-y-10 opacity-0'
            }`}
          >
            <div className="rounded-[2rem] border border-[var(--border)] bg-[var(--surface)]/95 p-5 shadow-[var(--shadow-soft)] backdrop-blur-xl sm:p-10 space-y-4">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--primary-soft)] px-3.5 py-1 text-xs font-bold text-[var(--primary)]">
                <Mic className="h-3.5 w-3.5" />
                {SCENE_CAPTIONS.speak.eyebrow[lang]}
              </span>

              <h2 className="font-[family-name:var(--font-display)] text-2xl font-bold text-[var(--fg)] sm:text-4xl">
                {SCENE_CAPTIONS.speak.title[lang]}
              </h2>

              <p className="text-sm leading-relaxed text-[var(--fg-muted)] sm:text-base">
                {SCENE_CAPTIONS.speak.body[lang]}
              </p>

              <div aria-hidden="true" className="flex items-center justify-center gap-1.5 py-1">
                {[18, 34, 48, 28, 42, 52, 30, 44, 22, 36, 18].map((h, i) => (
                  <span
                    key={i}
                    className="w-1.5 rounded-full bg-[var(--primary)]/80"
                    style={{
                      height: `${h}px`,
                      opacity: 0.45 + (i % 3) * 0.2,
                    }}
                  />
                ))}
              </div>

              <div className="mx-auto inline-block rounded-2xl border border-[var(--border)] bg-[var(--surface)] px-4 py-2.5 text-sm font-semibold text-[var(--fg)]">
                {SCENE_CAPTIONS.speak.sampleQuery[lang]}
              </div>

              <p className="text-xs font-medium text-[var(--fg-subtle)]">
                {SCENE_CAPTIONS.speak.fallbackNote[lang]}
              </p>
            </div>
          </div>

          {/* SCENE 2: RETRIEVE */}
          <div
            aria-hidden={activeScene !== 2}
            className={`absolute inset-x-4 mx-auto max-w-3xl transition-all duration-500 ease-out ${
              activeScene === 2
                ? 'pointer-events-auto translate-y-0 opacity-100'
                : 'pointer-events-none translate-y-10 opacity-0'
            }`}
          >
            <div className="rounded-[2rem] border border-[var(--border)] bg-[var(--surface)]/95 p-4 shadow-[var(--shadow-soft)] backdrop-blur-xl sm:p-8 space-y-4">
              <div className="text-center space-y-2">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--primary-soft)] px-3.5 py-1 text-xs font-bold text-[var(--primary)]">
                  <ShieldCheck className="h-3.5 w-3.5" />
                  {SCENE_CAPTIONS.retrieve.eyebrow[lang]}
                </span>
                <h2 className="font-[family-name:var(--font-display)] text-2xl font-bold text-[var(--fg)] sm:text-4xl">
                  {SCENE_CAPTIONS.retrieve.title[lang]}
                </h2>
                <p className="mx-auto max-w-2xl text-balance text-xs leading-relaxed text-[var(--fg-muted)] sm:text-sm">
                  {SCENE_CAPTIONS.retrieve.body[lang]}
                </p>
              </div>

              <div
                className="flex flex-wrap items-center justify-center gap-2"
                role="tablist"
                aria-label="Official source nodes"
              >
                {SOURCE_NODES.map((node) => {
                  const selected = node.id === activeSourceId;
                  return (
                    <button
                      key={node.id}
                      type="button"
                      role="tab"
                      aria-selected={selected}
                      onMouseEnter={() => setActiveSourceId(node.id)}
                      onFocus={() => setActiveSourceId(node.id)}
                      onClick={() => setActiveSourceId(node.id)}
                      className={`min-h-[42px] rounded-xl border px-4 py-1.5 text-xs font-bold transition-all sm:text-sm ${
                        selected
                          ? 'border-[var(--primary)] bg-[var(--primary)] text-[var(--primary-ink)] shadow-sm'
                          : 'border-[var(--border-strong)] bg-[var(--surface)] text-[var(--fg)] hover:border-[var(--primary)]'
                      }`}
                    >
                      {node.displayLabel?.[lang] ?? node.label}
                    </button>
                  );
                })}
              </div>

              <div
                role="tooltip"
                className="rounded-2xl border border-[var(--border-strong)] bg-[var(--surface)] p-4 shadow-sm"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <div className="text-sm font-bold text-[var(--fg)]">
                      {activeSource.label} — {activeSource.fullName[lang]}
                    </div>
                    <p className="mt-0.5 text-xs text-[var(--fg-muted)]">
                      {activeSource.note[lang]}
                    </p>
                  </div>
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-400/50 bg-[var(--accent-soft)] px-3 py-1 font-mono text-[11px] font-bold text-[var(--accent)]">
                    <Calendar className="h-3 w-3" />
                    {activeSource.sampleDate} · {activeSource.sampleLabel[lang]}
                  </span>
                </div>
              </div>

              <div className="text-center text-[11px] text-[var(--fg-subtle)]">
                {SCENE_CAPTIONS.retrieve.tooltipHint[lang]}
              </div>
            </div>
          </div>

          {/* SCENE 3: VERIFY */}
          <div
            aria-hidden={activeScene !== 3}
            className={`absolute inset-x-4 mx-auto max-w-3xl transition-all duration-500 ease-out ${
              activeScene === 3
                ? 'pointer-events-auto translate-y-0 opacity-100'
                : 'pointer-events-none translate-y-10 opacity-0'
            }`}
          >
            <div className="rounded-[2rem] border border-[var(--border)] bg-[var(--surface)]/95 p-4 shadow-[var(--shadow-soft)] backdrop-blur-xl sm:p-7 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--primary-soft)] px-3.5 py-1 text-xs font-bold text-[var(--primary)]">
                  <ShieldCheck className="h-3.5 w-3.5" />
                  {SCENE_CAPTIONS.verify.eyebrow[lang]}
                </span>
                <span className="rounded-full border border-[var(--border-strong)] bg-[var(--surface)] px-3 py-1 text-[11px] font-semibold text-[var(--fg-muted)]">
                  {SCENE_CAPTIONS.verify.simulationBadge[lang]}
                </span>
              </div>

              <h2 className="font-[family-name:var(--font-display)] text-2xl font-bold text-[var(--fg)] sm:text-3xl">
                {SCENE_CAPTIONS.verify.title[lang]}
              </h2>

              <div className="space-y-2">
                <div className="text-xs font-bold uppercase tracking-wide text-[var(--fg-muted)]">
                  {SCENE_CAPTIONS.verify.switchLabel[lang]}
                </div>
                <div
                  role="radiogroup"
                  aria-label={SCENE_CAPTIONS.verify.switchLabel[lang]}
                  className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap"
                  onKeyDown={(e) => {
                    const order: VerifySimulation[] = ['pass', 'stale', 'conflict', 'unsupported'];
                    const i = order.indexOf(verifyMode);
                    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
                      e.preventDefault();
                      setVerifyMode(order[(i + 1) % order.length]);
                    } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
                      e.preventDefault();
                      setVerifyMode(order[(i - 1 + order.length) % order.length]);
                    }
                  }}
                >
                  {(['pass', 'stale', 'conflict', 'unsupported'] as VerifySimulation[]).map((m) => {
                    const selected = verifyMode === m;
                    const activeColor =
                      m === 'pass'
                        ? 'border-emerald-600 bg-emerald-600 text-white'
                        : m === 'stale'
                        ? 'border-amber-500 bg-amber-500 text-white'
                        : m === 'conflict'
                        ? 'border-orange-600 bg-orange-600 text-white'
                        : 'border-rose-600 bg-rose-600 text-white';
                    return (
                      <button
                        key={m}
                        type="button"
                        role="radio"
                        aria-checked={selected}
                        tabIndex={selected ? 0 : -1}
                        onClick={() => setVerifyMode(m)}
                        className={`min-h-[42px] rounded-xl border px-3.5 py-1.5 text-xs font-bold transition-colors ${
                          selected
                            ? activeColor
                            : 'border-[var(--border-strong)] bg-[var(--surface)] text-[var(--fg)] hover:border-[var(--primary)]'
                        }`}
                      >
                        {SCENE_CAPTIONS.verify.modes[m][lang]}
                      </button>
                    );
                  })}
                </div>
              </div>

              <VerifyDiagram2D mode={verifyMode} lang={lang} lite={!isEnhanced} />
            </div>
          </div>

          {/* SCENE 4: OUTCOME */}
          <div
            aria-hidden={activeScene !== 4}
            className={`absolute inset-x-4 mx-auto max-w-4xl transition-all duration-500 ease-out ${
              activeScene === 4
                ? 'pointer-events-auto translate-y-0 opacity-100'
                : activeScene < 4
                ? 'pointer-events-none translate-y-10 opacity-0'
                : 'pointer-events-none -translate-y-10 opacity-0'
            }`}
          >
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-center gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border)] bg-[var(--surface)]/92 px-3.5 py-1 text-xs font-bold text-[var(--primary)] backdrop-blur-md">
                  <ShieldCheck className="h-3.5 w-3.5" />
                  {SCENE_CAPTIONS.outcome.eyebrow[lang]}
                </span>
                <span className="rounded-full border border-[var(--border-strong)] bg-[var(--surface)]/92 px-3 py-1 text-[11px] font-semibold text-[var(--fg-muted)]">
                  {lang === 'hi'
                    ? 'उदाहरण सैंपल'
                    : lang === 'mr'
                    ? 'नमुना उदाहरण'
                    : 'Illustrative sample'}
                </span>
              </div>

              <div className="grid gap-4 md:grid-cols-2">
                <div className="rounded-[1.75rem] border-2 border-emerald-500/50 bg-[var(--surface)]/94 p-5 shadow-[var(--shadow-soft)] backdrop-blur-xl space-y-3.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 text-sm font-bold text-emerald-800 dark:text-emerald-300">
                      <CheckCircle2 className="h-5 w-5" />
                      {SCENE_CAPTIONS.outcome.greenCaption[lang]}
                    </span>
                    <span
                      aria-label="Voice playback pulse"
                      className="flex h-8 w-8 items-center justify-center rounded-full bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 animate-pulse"
                    >
                      <Volume2 className="h-4 w-4" />
                    </span>
                  </div>

                  <ol className="list-decimal list-inside space-y-1 text-xs leading-relaxed text-[var(--fg)]">
                    {SCENE_CAPTIONS.outcome.sampleAnswerSteps[lang].map((st) => (
                      <li key={st}>{st}</li>
                    ))}
                  </ol>

                  <div className="flex flex-wrap items-center gap-2 text-[11px]">
                    <a
                      href="https://pmfby.gov.in"
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 rounded-full border border-emerald-500/40 bg-emerald-500/10 px-2.5 py-0.5 font-semibold text-emerald-900 dark:text-emerald-200 hover:bg-emerald-500/20"
                    >
                      pmfby.gov.in <ExternalLink className="h-2.5 w-2.5" />
                    </a>
                    <span className="rounded-full bg-[var(--surface-muted)] px-2.5 py-0.5 font-mono text-[var(--fg-muted)]">
                      2024-11-06 · {lang === 'hi' ? 'उदाहरण' : lang === 'mr' ? 'नमुना' : 'sample'}
                    </span>
                  </div>

                  <div className="border-t border-[var(--border)] pt-2.5">
                    <div className="mb-1.5 flex items-center gap-1 text-[11px] font-bold text-[var(--fg-muted)]">
                      <FileText className="h-3.5 w-3.5 text-[var(--primary)]" />{' '}
                      {lang === 'hi' ? 'दस्तावेज़' : lang === 'mr' ? 'कागदपत्रे' : 'Documents'}
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {SCENE_CAPTIONS.outcome.docs[lang].map((doc) => (
                        <span
                          key={doc}
                          className="rounded-lg border border-[var(--border)] bg-[var(--surface)] px-2 py-0.5 text-[11px] font-medium text-[var(--fg)]"
                        >
                          ✓ {doc}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="rounded-[1.75rem] border-2 border-amber-500/60 bg-[var(--surface)]/94 p-5 shadow-[var(--shadow-soft)] backdrop-blur-xl space-y-3.5">
                  <div className="flex items-center gap-2 text-sm font-bold text-[var(--accent)]">
                    <AlertTriangle className="h-5 w-5" />
                    {SCENE_CAPTIONS.outcome.amberCaption[lang]}
                  </div>

                  <div className="rounded-2xl border border-amber-400/60 bg-[var(--accent-soft)] p-3.5 space-y-1.5 text-xs">
                    <div className="flex items-center gap-2 font-bold text-amber-950 dark:text-amber-200">
                      <Box className="h-4 w-4 text-amber-600" />
                      {lang === 'hi' ? 'केस पैकेट' : lang === 'mr' ? 'केस पॅकेट' : 'Case Packet'} ·{' '}
                      {SCENE_CAPTIONS.outcome.casePacket.scheme}
                    </div>
                    <p className="text-amber-900/90 dark:text-amber-100/90">
                      <strong>
                        {lang === 'hi'
                          ? 'दिए गए उत्तर:'
                          : lang === 'mr'
                          ? 'दिलेली उत्तरे:'
                          : 'Answers given:'}
                      </strong>{' '}
                      {SCENE_CAPTIONS.outcome.casePacket.answersGiven[lang]}
                    </p>
                    <p className="text-amber-900/90 dark:text-amber-100/90">
                      <strong>
                        {lang === 'hi'
                          ? 'अधूरी जानकारी:'
                          : lang === 'mr'
                          ? 'अपूर्ण माहिती:'
                          : 'Missing facts:'}
                      </strong>{' '}
                      {SCENE_CAPTIONS.outcome.casePacket.missingFacts[lang]}
                    </p>
                  </div>

                  <div className="flex items-center justify-between gap-2 pt-1">
                    <span className="h-2.5 w-2.5 rounded-full bg-amber-500 animate-ping" />
                    <div className="h-[2px] flex-1 bg-gradient-to-r from-amber-500/70 to-amber-600/30" />
                    <span className="inline-flex items-center gap-1.5 rounded-xl border border-amber-500/50 bg-[var(--surface)] px-3 py-1.5 text-xs font-bold text-[var(--fg)] shadow-sm">
                      <UserCheck className="h-4 w-4 text-amber-600" />
                      {SCENE_CAPTIONS.outcome.casePacket.officerNode[lang]}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* SCENE 5: RULES */}
          <div
            aria-hidden={activeScene !== 5}
            className={`absolute inset-x-4 mx-auto max-w-4xl transition-all duration-500 ease-out ${
              activeScene === 5
                ? 'pointer-events-auto translate-y-0 opacity-100'
                : activeScene < 5
                ? 'pointer-events-none translate-y-10 opacity-0'
                : 'pointer-events-none -translate-y-10 opacity-0'
            }`}
          >
            <div className="rounded-[2rem] border border-[var(--border)] bg-[var(--surface)]/95 p-4 shadow-[var(--shadow-soft)] backdrop-blur-xl sm:p-8 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--primary-soft)] px-3.5 py-1 text-xs font-bold text-[var(--primary)]">
                  <Box className="h-3.5 w-3.5" />
                  {SCENE_CAPTIONS.rules.eyebrow[lang]}
                </span>
                <span className="rounded-full border border-amber-400/50 bg-[var(--accent-soft)] px-3 py-1 text-[11px] font-bold text-[var(--accent)]">
                  {SCENE_CAPTIONS.rules.preliminaryNote[lang]}
                </span>
              </div>

              <h2 className="font-[family-name:var(--font-display)] text-2xl font-bold text-[var(--fg)] sm:text-3xl">
                {SCENE_CAPTIONS.rules.title[lang]}
              </h2>

              <div className="grid items-center gap-4 md:grid-cols-3">
                <div className="flex flex-wrap gap-2 md:flex-col">
                  {SCENE_CAPTIONS.rules.questions.map((q) => (
                    <span
                      key={q.id}
                      className="inline-flex items-center gap-2 rounded-full border border-[var(--border-strong)] bg-[var(--surface)] px-3 py-1.5 text-xs font-semibold text-[var(--fg)]"
                    >
                      <span className="h-2.5 w-2.5 rounded-full bg-[var(--primary)] animate-pulse" />
                      {q[lang]}
                    </span>
                  ))}
                </div>

                <div className="flex flex-col items-center justify-center py-4">
                  <div className="flex h-24 w-24 items-center justify-center rounded-2xl border-2 border-[var(--primary)] bg-[var(--primary-soft)] shadow-[var(--shadow-lift)]">
                    <div className="text-center font-mono text-xs font-bold text-[var(--primary)]">
                      rules/
                      <br />
                      *.yaml
                    </div>
                  </div>
                  <span className="mt-2 font-mono text-[10px] font-semibold text-[var(--fg-subtle)]">
                    {lang === 'hi'
                      ? 'उदाहरण · LLM नहीं'
                      : lang === 'mr'
                      ? 'उदाहरण · LLM नाही'
                      : 'Illustrative · No LLM'}
                  </span>
                </div>

                <div className="flex flex-col gap-2">
                  <span className="rounded-xl border border-emerald-500/50 bg-emerald-500/10 px-3.5 py-2 text-center text-xs font-bold text-emerald-800 dark:text-emerald-300">
                    {UI_COPY.verdicts.ELIGIBLE[lang]}
                  </span>
                  <span className="rounded-xl border border-rose-500/50 bg-rose-500/10 px-3.5 py-2 text-center text-xs font-bold text-rose-800 dark:text-rose-300">
                    {UI_COPY.verdicts.NOT_ELIGIBLE[lang]}
                  </span>
                  <span className="rounded-xl border border-amber-500/50 bg-[var(--accent-soft)] px-3.5 py-2 text-center text-xs font-bold text-[var(--accent)]">
                    {UI_COPY.verdicts.ASK_OFFICER[lang]}
                  </span>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border)] pt-3">
                <span className="text-xs text-[var(--fg-muted)]">
                  {lang === 'hi'
                    ? `${SCENE_CAPTIONS.rules.preliminaryNote.hi} — हमेशा आधिकारिक पोर्टल पर पुष्टि करें।`
                    : lang === 'mr'
                    ? `${SCENE_CAPTIONS.rules.preliminaryNote.mr} — नेहमी अधिकृत पोर्टलवर खात्री करा.`
                    : `${SCENE_CAPTIONS.rules.preliminaryNote.en} — always verify on official portals.`}
                </span>
                <Link
                  href="/eligibility"
                  className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl bg-[var(--primary)] px-4 text-xs font-bold text-[var(--primary-ink)] hover:bg-[var(--primary-hover)]"
                >
                  {lang === 'hi'
                    ? 'पात्रता जांच खोलें'
                    : lang === 'mr'
                    ? 'पात्रता तपासणी उघडा'
                    : 'Open Eligibility Checker'}{' '}
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>
          </div>

          {/* SCENE 6: TARGETS */}
          <div
            aria-hidden={activeScene !== 6}
            className={`absolute inset-x-4 mx-auto max-w-4xl transition-all duration-500 ease-out ${
              activeScene === 6
                ? 'pointer-events-auto translate-y-0 opacity-100'
                : 'pointer-events-none translate-y-10 opacity-0'
            }`}
          >
            <div className="rounded-[2rem] border border-[var(--border)] bg-[var(--surface)]/95 p-4 shadow-[var(--shadow-soft)] backdrop-blur-xl sm:p-8 space-y-3.5 text-center">
              <div className="flex flex-wrap items-center justify-center gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--primary-soft)] px-3.5 py-1 text-xs font-bold text-[var(--primary)]">
                  <ShieldCheck className="h-3.5 w-3.5" />
                  {SCENE_CAPTIONS.targets.eyebrow[lang]}
                </span>
                <span className="rounded-full border border-[var(--border-strong)] bg-[var(--surface)] px-3 py-1 text-[11px] font-bold text-[var(--fg-muted)]">
                  {SCENE_CAPTIONS.targets.badge[lang]}
                </span>
              </div>

              <h2 className="font-[family-name:var(--font-display)] text-2xl font-bold text-[var(--fg)] sm:text-4xl">
                {SCENE_CAPTIONS.targets.title[lang]}
              </h2>

              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                {SCENE_CAPTIONS.targets.monoliths.map((m) => (
                  <div
                    key={m.value}
                    className="rounded-2xl border border-[var(--border-strong)] bg-[var(--surface)] p-3 shadow-sm sm:p-4"
                  >
                    <div className="font-mono text-2xl font-bold whitespace-nowrap tracking-tight text-[var(--primary)] sm:text-3xl">
                      {m.value}
                    </div>
                    <div className="mt-1 text-[11px] font-medium text-[var(--fg-muted)] sm:text-xs">
                      {m.label[lang]}
                    </div>
                    <div className="mt-1 font-mono text-[10px] font-semibold uppercase tracking-wide text-[var(--fg-muted)]">
                      {SCENE_CAPTIONS.targets.badge[lang]}
                    </div>
                  </div>
                ))}
              </div>

              <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
                <Link
                  href="/copilot"
                  className="inline-flex min-h-[48px] items-center gap-2 rounded-2xl bg-[var(--primary)] px-6 text-sm font-bold text-[var(--primary-ink)] shadow-md hover:bg-[var(--primary-hover)]"
                >
                  {UI_COPY.actions.send[lang]} <ArrowRight className="h-4 w-4" />
                </Link>
              </div>

              <div className="flex flex-wrap items-center justify-center gap-2 border-t border-[var(--border)] pt-4">
                {[
                  { href: '/copilot', label: UI_COPY.nav.copilot[lang] },
                  { href: '/eligibility', label: UI_COPY.nav.eligibility[lang] },
                  { href: '/weather', label: UI_COPY.nav.weather[lang] },
                  { href: '/cases', label: UI_COPY.nav.cases[lang] },
                  { href: '/eval', label: UI_COPY.nav.eval[lang] },
                ].map((lnk) => (
                  <Link
                    key={lnk.href}
                    href={lnk.href}
                    className="inline-flex min-h-[38px] items-center rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3.5 text-xs font-semibold text-[var(--fg)] hover:border-[var(--primary)] hover:text-[var(--primary)]"
                  >
                    {lnk.label}
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Centered animated mouse scroll hint at the bottom of Scene 0 */}
        {activeScene === 0 && (
          <button
            type="button"
            onClick={() => scrollToScene(1)}
            aria-label="Scroll to next section"
            className="absolute bottom-5 left-1/2 z-30 flex -translate-x-1/2 flex-col items-center gap-1.5 text-white/80 transition-opacity hover:text-white"
          >
            <span className="flex h-7 w-[18px] justify-center rounded-full border-2 border-white/65 pt-1">
              <span className="scroll-wheel h-1.5 w-1 rounded-full bg-emerald-300" />
            </span>
            <span className="text-[10px] font-semibold uppercase tracking-[0.18em]">
              {lang === 'hi' ? 'स्क्रॉल' : lang === 'mr' ? 'स्क्रोल' : 'Scroll'}
            </span>
          </button>
        )}

        {/* Subtle bottom-right corner control for Lite mode toggle (moved out from under navbar) */}
        <button
          type="button"
          onClick={handleToggleLite}
          className="absolute bottom-4 right-4 z-30 inline-flex min-h-[30px] items-center gap-1.5 rounded-full border border-white/20 bg-[#07160e]/60 px-2.5 py-1 text-[10px] font-semibold text-white/75 backdrop-blur-md transition-colors hover:border-emerald-400/60 hover:text-white md:right-28"
        >
          <ZapOff className="h-3 w-3 text-emerald-400" />
          {report?.tier === 'LITE' && report.overridden
            ? lang === 'hi'
              ? '3D चालू करें'
              : lang === 'mr'
              ? '3D सुरू करा'
              : 'Enable effects'
            : lang === 'hi'
            ? 'लाइट मोड'
            : lang === 'mr'
            ? 'लाइट मोड'
            : 'Lite mode'}
        </button>
      </div>
    </div>
  );
}
