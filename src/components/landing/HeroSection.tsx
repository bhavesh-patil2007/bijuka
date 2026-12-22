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
import { UI_COPY } from '@/lib/i18n';
import {
  detectQualityTier,
  TIER_STORAGE_KEY,
  type QualityReport,
} from '@/lib/qualityTier';
import { LiteFallback } from '@/components/hero3d/LiteFallback';
import { VerifyDiagram2D } from '@/components/hero3d/VerifyDiagram2D';
import {
  SCENE_CAPTIONS,
  SOURCE_NODES,
  type SceneIndex,
  type VerifySimulation,
} from '@/components/hero3d/sceneData';
import type { Scene3DStats } from '@/components/hero3d/FarmlandCanvas';

const FarmlandCanvas = dynamic(() => import('@/components/hero3d/FarmlandCanvas'), {
  ssr: false,
  loading: () => <LiteFallback />,
});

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
    pos: 'lg:top-6 lg:right-16',
    badgeClass: 'bg-[var(--accent-soft)] text-[var(--accent)] border-amber-400/50',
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
    pos: 'lg:top-[44%] lg:-left-2',
    badgeClass: 'bg-orange-500/15 text-orange-800 dark:text-orange-300 border-orange-400/50',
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
    pos: 'lg:bottom-4 lg:right-16',
    badgeClass: 'bg-emerald-500/15 text-emerald-800 dark:text-emerald-300 border-emerald-400/50',
  },
];

export function HeroSection() {
  const { lang, theme } = useApp();
  const router = useRouter();
  const stageRef = useRef<HTMLDivElement>(null);
  const progressRef = useRef(0);
  const verifyModeRef = useRef<VerifySimulation>('pass');
  const [heroQuery, setHeroQuery] = useState('');

  const [report, setReport] = useState<QualityReport | null>(null);
  const [stats, setStats] = useState<Scene3DStats | null>(null);
  const [contextLost, setContextLost] = useState(false);
  const [parallax, setParallax] = useState({ x: 0, y: 0 });
  const [activeScene, setActiveScene] = useState<SceneIndex>(0);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [activeSourceId, setActiveSourceId] = useState<string>(SOURCE_NODES[0].id);
  const [verifyMode, setVerifyMode] = useState<VerifySimulation>('pass');
  const [showLiteSuggestion, setShowLiteSuggestion] = useState(false);
  const [dismissedLiteSuggestion, setDismissedLiteSuggestion] = useState(false);
  const lowFpsSinceRef = useRef<number | null>(null);
  const dismissedLiteRef = useRef(false);

  useEffect(() => {
    dismissedLiteRef.current = dismissedLiteSuggestion;
  }, [dismissedLiteSuggestion]);

  const setSimMode = (next: VerifySimulation) => {
    verifyModeRef.current = next;
    setVerifyMode(next);
  };

  useEffect(() => {
    const id = window.setTimeout(() => {
      setReport(detectQualityTier());
    }, 0);
    return () => window.clearTimeout(id);
  }, []);

  useEffect(() => {
    const onVis = () => {
      if (document.hidden) lowFpsSinceRef.current = null;
    };
    document.addEventListener('visibilitychange', onVis);
    return () => document.removeEventListener('visibilitychange', onVis);
  }, []);

  // Scroll-scrubbed progress (0 -> 1 across the 3-scene stage)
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

  useEffect(() => {
    if (typeof window === 'undefined') return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const onMove = (e: PointerEvent) => {
      const x = (e.clientX / Math.max(window.innerWidth, 1) - 0.5) * 20;
      const y = (e.clientY / Math.max(window.innerHeight, 1) - 0.5) * 14;
      setParallax({ x, y });
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    return () => window.removeEventListener('pointermove', onMove);
  }, []);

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

  const handleStats = useCallback((nextStats: Scene3DStats) => {
    setStats(nextStats);
    if (dismissedLiteRef.current) return;
    if (nextStats.fps > 0 && nextStats.fps < 30) {
      if (lowFpsSinceRef.current === null) {
        lowFpsSinceRef.current = performance.now();
      } else if (performance.now() - lowFpsSinceRef.current >= 3000) {
        setShowLiteSuggestion(true);
      }
    } else if (nextStats.fps >= 30) {
      lowFpsSinceRef.current = null;
    }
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
      setStats(null);
      setReport({
        ...report,
        tier: 'LITE',
        reasons: ['user_override_lite'],
        overridden: true,
      });
    }
  };

  const handleContextLost = useCallback(() => {
    setContextLost(true);
    setStats(null);
    setShowLiteSuggestion(false);
    lowFpsSinceRef.current = null;
  }, []);

  const handleHeroSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const q = heroQuery.trim();
    router.push(q ? `/copilot?q=${encodeURIComponent(q)}` : '/copilot');
  };

  const copilotHref = heroQuery.trim()
    ? `/copilot?q=${encodeURIComponent(heroQuery.trim())}`
    : '/copilot';

  const use3D = report && report.tier !== 'LITE' && !contextLost;
  const activeTierLabel = contextLost
    ? 'LITE (fallback)'
    : report?.tier === 'HIGH'
    ? '3D · HIGH'
    : report?.tier === 'MEDIUM'
    ? '3D · MEDIUM'
    : 'LITE MODE';

  const activeSource = SOURCE_NODES.find((s) => s.id === activeSourceId) || SOURCE_NODES[0];

  return (
    <div ref={stageRef} className="relative h-[600vh] w-full border-b border-[var(--border)]">
      <div className="sticky top-[68px] h-[calc(100svh-68px)] w-full overflow-hidden bg-[#eaf2e5] dark:bg-[#07130c]">
        {/* Background: 3D procedural farmland (scroll-scrubbed) or matching LITE CSS/SVG fallback */}
        {use3D ? (
          <FarmlandCanvas
            tier={report.tier as 'HIGH' | 'MEDIUM'}
            dark={theme === 'dark'}
            progressRef={progressRef}
            verifyModeRef={verifyModeRef}
            onStats={handleStats}
            onContextLost={handleContextLost}
          />
        ) : (
          <LiteFallback activeScene={activeScene} progress={scrollProgress} />
        )}

        {/* Scrim for guaranteed WCAG AA contrast on DOM captions */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#f6f8f4]/82 via-[#f6f8f4]/38 to-[#f6f8f4]/20 dark:from-[#07130c]/88 dark:via-[#07130c]/52 dark:to-[#07130c]/30"
        />

        {/* Top utility bar: Tier + draw calls + triangles + FPS + Skip 3D / Lite mode */}
        <div className="relative z-30 mx-auto flex max-w-[1200px] flex-wrap items-center justify-between gap-2 px-4 pt-2 sm:justify-end sm:pt-3 md:pr-28">
          <span
            data-testid="tier-badge"
            className="inline-flex max-w-full items-center gap-1.5 rounded-full border border-[var(--border)] bg-[var(--surface)]/92 px-2.5 py-1 text-[10px] font-mono font-semibold text-[var(--fg-muted)] backdrop-blur-md sm:text-[11px]"
            title={report ? `Reasons: ${report.reasons.join(', ')}` : 'Detecting quality tier'}
          >
            <Layers className="h-3 w-3 shrink-0 text-[var(--primary)]" />
            <span className="truncate">
              {activeTierLabel}
              {stats ? ` · ${stats.drawCalls} dc · ${stats.triangles} tris · ${stats.fps} fps` : ''}
            </span>
          </span>

          <button
            type="button"
            onClick={handleToggleLite}
            className="inline-flex min-h-[34px] shrink-0 items-center gap-1.5 rounded-full border border-[var(--border-strong)] bg-[var(--surface)]/92 px-3 py-1 text-[11px] font-semibold text-[var(--fg)] backdrop-blur-md transition-colors hover:border-[var(--primary)] sm:min-h-[36px] sm:px-3.5 sm:text-xs"
          >
            <ZapOff className="h-3.5 w-3.5 text-[var(--primary)]" />
            {report?.tier === 'LITE' && report.overridden
              ? lang === 'hi'
                ? '3D दृश्य चालू करें'
                : lang === 'mr'
                ? '3D दृश्य सुरू करा'
                : 'Enable 3D view'
              : lang === 'hi'
              ? 'लाइट मोड (3D बंद)'
              : lang === 'mr'
              ? 'लाइट मोड (3D बंद)'
              : 'Skip 3D / Lite mode'}
          </button>
        </div>

        {/* Low-FPS suggestion banner (shown if FPS stays < 30 for 3 consecutive seconds) */}
        {showLiteSuggestion && use3D && (
          <div
            role="status"
            aria-live="polite"
            data-testid="low-fps-banner"
            className="relative z-40 mx-auto mt-2 flex max-w-[640px] flex-wrap items-center justify-between gap-2 rounded-2xl border border-amber-400/70 bg-[var(--surface)]/96 px-3.5 py-2.5 text-xs shadow-md backdrop-blur-md"
          >
            <div className="flex items-center gap-2 text-[var(--fg)]">
              <AlertTriangle className="h-4 w-4 shrink-0 text-amber-600 dark:text-amber-400" />
              <span>
                3D frame rate is below 30 fps{stats ? ` (${stats.fps} fps)` : ''}.
              </span>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleToggleLite}
                className="inline-flex min-h-[32px] items-center gap-1.5 rounded-xl bg-[var(--primary)] px-3 py-1 text-[11px] font-bold text-[var(--primary-ink)] transition-colors hover:bg-[var(--primary-hover)]"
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
                className="inline-flex min-h-[32px] items-center rounded-xl border border-[var(--border-strong)] px-2.5 py-1 text-[11px] font-semibold text-[var(--fg-muted)] hover:border-[var(--primary)] hover:text-[var(--fg)]"
              >
                Dismiss
              </button>
            </div>
          </div>
        )}

        {/* Side Progress Rail (00 HERO · 01 SPEAK · 02 RETRIEVE) */}
        <aside
          aria-label="Scene progress"
          className="fixed right-3 top-1/2 z-40 hidden -translate-y-1/2 flex-col items-end gap-3 md:flex lg:right-5"
        >
          <div className="relative flex flex-col items-end gap-4 rounded-2xl border border-[var(--border)] bg-[var(--surface-glass)] px-2.5 py-3 backdrop-blur-xl shadow-sm">
            {/* Vertical progress track */}
            <div
              aria-hidden="true"
              className="absolute right-[15px] top-6 bottom-6 w-[2px] rounded-full bg-[var(--border)]"
            >
              <div
                className="w-full rounded-full bg-[var(--primary)] transition-all duration-150"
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
                      isActive ? 'text-[var(--primary)]' : 'text-[var(--fg-subtle)]'
                    }`}
                  >
                    {info[lang]}
                  </span>
                  <span
                    className={`flex h-3 w-3 items-center justify-center rounded-full border-2 transition-all ${
                      isActive
                        ? 'scale-125 border-[var(--primary)] bg-[var(--primary)]'
                        : 'border-[var(--border-strong)] bg-[var(--surface)]'
                    }`}
                  />
                </button>
              );
            })}
          </div>
        </aside>

        {/* Mobile compact scene stepper pill (single scrollable row so zero vertical bloat) */}
        <div className="relative z-30 mx-auto mt-1.5 flex max-w-[1200px] flex-nowrap items-center gap-1.5 overflow-x-auto px-4 pb-1 md:hidden">
          {([0, 1, 2, 3, 4, 5, 6] as SceneIndex[]).map((idx) => {
            const info = SCENE_CAPTIONS.rail[idx];
            const isActive = activeScene === idx;
            return (
              <button
                key={idx}
                type="button"
                onClick={() => scrollToScene(idx)}
                className={`shrink-0 rounded-full border px-2.5 py-1 text-[10px] font-bold transition-colors whitespace-nowrap ${
                  isActive
                    ? 'border-[var(--primary)] bg-[var(--primary)] text-[var(--primary-ink)]'
                    : 'border-[var(--border)] bg-[var(--surface)]/92 text-[var(--fg-muted)] backdrop-blur-md'
                }`}
              >
                {info.code} · {info[lang]}
              </button>
            );
          })}
        </div>

        {/* Scene layers inside sticky viewport */}
        <div className="relative z-10 mx-auto flex h-[calc(100%-86px)] max-w-[1200px] items-center overflow-y-auto px-4 py-2 sm:h-[calc(100%-64px)] md:overflow-visible md:pr-28">
          {/* SCENE 0: HERO */}
          <div
            aria-hidden={activeScene !== 0}
            className={`absolute inset-x-4 grid items-center gap-6 transition-all duration-500 ease-out lg:grid-cols-12 lg:gap-10 ${
              activeScene === 0
                ? 'pointer-events-auto translate-y-0 opacity-100'
                : 'pointer-events-none -translate-y-8 opacity-0'
            }`}
          >
            <div className="space-y-3.5 sm:space-y-5 lg:col-span-6">
              <div className="hidden sm:inline-flex items-center gap-2 rounded-full border border-[var(--border)] bg-[var(--surface)]/92 px-3.5 py-1.5 text-xs font-semibold text-[var(--primary)] backdrop-blur-md">
                <ShieldCheck className="h-3.5 w-3.5 shrink-0" />
                {UI_COPY.hero.badge[lang]}
              </div>

              <h1 className="font-[family-name:var(--font-display)] text-3xl font-bold leading-[1.18] tracking-tight text-[var(--fg)] sm:text-5xl lg:text-6xl">
                {UI_COPY.hero.title[lang]}
              </h1>

              <p className="max-w-xl text-sm leading-relaxed text-[var(--fg)]/85 sm:text-base lg:text-lg">
                {UI_COPY.hero.subtitle[lang]}
              </p>

              {/* Hero question input deep-linking into /copilot with ?q= prefilled */}
              <form
                onSubmit={handleHeroSubmit}
                className="flex max-w-xl items-center gap-2 rounded-2xl border border-[var(--border-strong)] bg-[var(--surface)]/95 p-1.5 shadow-[var(--shadow-soft)] backdrop-blur-md focus-within:border-[var(--primary)]"
              >
                <label htmlFor="hero-question-input" className="sr-only">
                  {UI_COPY.actions.askPlaceholder[lang]}
                </label>
                <input
                  id="hero-question-input"
                  type="text"
                  value={heroQuery}
                  onChange={(e) => setHeroQuery(e.target.value)}
                  placeholder={UI_COPY.actions.askPlaceholder[lang]}
                  className="min-w-0 flex-1 bg-transparent px-3 py-2 text-sm text-[var(--fg)] placeholder:text-[var(--fg-subtle)] focus:outline-none"
                />
                <button
                  type="submit"
                  className="inline-flex min-h-[42px] shrink-0 items-center justify-center gap-1.5 rounded-xl bg-[var(--primary)] px-4 text-xs font-bold text-[var(--primary-ink)] shadow-sm transition-colors hover:bg-[var(--primary-hover)] sm:text-sm"
                >
                  {UI_COPY.actions.send[lang]}
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </form>

              <div className="flex flex-wrap items-center gap-2.5 sm:gap-3">
                <Link
                  href={copilotHref}
                  aria-label="Open voice Copilot"
                  className="inline-flex h-[46px] w-[46px] items-center justify-center rounded-2xl border border-[var(--primary)]/40 bg-[var(--primary-soft)] text-[var(--primary)] lg:hidden"
                >
                  <Mic className="h-5 w-5" />
                </Link>

                <button
                  type="button"
                  onClick={() => scrollToScene(1)}
                  className="inline-flex min-h-[46px] items-center justify-center rounded-2xl border border-[var(--border-strong)] bg-[var(--surface)]/92 px-4 text-sm font-semibold text-[var(--fg)] backdrop-blur-md hover:border-[var(--primary)] sm:min-h-[48px] sm:px-5"
                >
                  {lang === 'hi'
                    ? 'स्क्रॉल: बोलें → खोजें'
                    : lang === 'mr'
                    ? 'स्क्रोल: बोला → शोध'
                    : 'Scroll: Speak → Retrieve'}
                </button>
              </div>

              <div className="flex flex-wrap gap-2">
                {(lang === 'hi'
                  ? ['केवल आधिकारिक स्रोत', 'अस्वीकार-प्रथम', 'नियम पात्रता तय करते हैं']
                  : lang === 'mr'
                  ? ['केवळ अधिकृत स्रोत', 'प्रथम खात्री', 'नियमच पात्रता ठरवतात']
                  : ['Official sources only', 'Abstain-first', 'Rules decide eligibility']
                ).map((chip) => (
                  <span
                    key={chip}
                    className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border)] bg-[var(--surface-glass)] px-3 py-1 text-[11px] font-medium text-[var(--fg-muted)] backdrop-blur-md sm:text-xs"
                  >
                    <CheckCircle2 className="h-3.5 w-3.5 text-[var(--primary)]" />
                    {chip}
                  </span>
                ))}
              </div>
            </div>

            <div className="relative hidden min-h-[340px] items-center justify-center lg:col-span-6 lg:flex">
              {/* Mic orb with ripple rings */}
              <div
                className="relative flex items-center justify-center transition-transform duration-300 ease-out"
                style={{ transform: `translate3d(${parallax.x * 0.45}px, ${parallax.y * 0.45}px, 0)` }}
              >
                <span
                  aria-hidden="true"
                  className="absolute h-44 w-44 rounded-full border border-[var(--primary)]/25 animate-ping [animation-duration:3.2s]"
                />
                <span aria-hidden="true" className="absolute h-36 w-36 rounded-full border border-[var(--primary)]/35" />
                <span aria-hidden="true" className="absolute h-28 w-28 rounded-full bg-[var(--primary)]/12 backdrop-blur-sm" />
                <Link
                  href={copilotHref}
                  aria-label="Open voice Copilot"
                  className="relative z-10 flex h-20 w-20 items-center justify-center rounded-full bg-[var(--primary)] text-[var(--primary-ink)] shadow-[var(--shadow-lift)] transition-transform hover:scale-105"
                >
                  <Mic className="h-8 w-8" />
                </Link>
              </div>

              {FLOATING_CITATIONS.map((c, idx) => (
                <div
                  key={c.id}
                  className={`absolute ${c.pos} w-[230px] rounded-2xl border border-[var(--border)] bg-[var(--surface-glass)] p-3.5 shadow-[var(--shadow-soft)] backdrop-blur-xl transition-transform duration-300 ease-out`}
                  style={{
                    transform: `translate3d(${parallax.x * (idx === 1 ? -0.55 : 0.75)}px, ${
                      parallax.y * (idx === 0 ? -0.5 : 0.65)
                    }px, 0)`,
                  }}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1 whitespace-nowrap text-xs font-bold text-[var(--fg)]">
                      {c.title}
                      <ExternalLink className="h-3 w-3 shrink-0 text-[var(--primary)]" />
                    </span>
                    <span className={`inline-flex shrink-0 whitespace-nowrap items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-bold ${c.badgeClass}`}>
                      {c.badge === 'VERIFIED' ? (
                        <CheckCircle2 className="h-2.5 w-2.5" />
                      ) : (
                        <AlertTriangle className="h-2.5 w-2.5" />
                      )}
                      {c.badge}
                    </span>
                  </div>
                  <p className="mt-1.5 text-[11px] text-[var(--fg-muted)]">{c.note[lang]}</p>
                  <div className="mt-1 font-mono text-[10px] text-[var(--fg-subtle)]">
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

              {/* Animated voice waveform bars */}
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

          {/* SCENE 2: RETRIEVE (Text-only source nodes + sample-date tooltips) */}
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

              {/* 5 pure-text source node buttons (no fake logos) */}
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

              {/* Active Source Tooltip showing sample date explicitly labelled "sample" */}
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

          {/* SCENE 3: VERIFY (4 gates + "Simulate a problem" switch + 2D diagram) */}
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

              {/* Keyboard-accessible "Simulate a problem" radiogroup */}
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
                      setSimMode(order[(i + 1) % order.length]);
                    } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
                      e.preventDefault();
                      setSimMode(order[(i - 1 + order.length) % order.length]);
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
                        onClick={() => setSimMode(m)}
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

              {/* Accessible 2D animated diagram (primary visual in LITE, synchronized status panel in 3D) */}
              <VerifyDiagram2D mode={verifyMode} lang={lang} lite={!use3D} />
            </div>
          </div>

          {/* SCENE 4: OUTCOME (Green answer card + Amber Case Packet cube -> KVK/CSC Officer) */}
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
                {/* Green Branch: Answer Card */}
                <div className="rounded-[1.75rem] border-2 border-emerald-500/50 bg-[var(--surface-glass)] p-5 shadow-[var(--shadow-soft)] backdrop-blur-xl space-y-3.5">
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

                {/* Amber Branch: Case Packet Cube -> KVK/CSC Officer */}
                <div className="rounded-[1.75rem] border-2 border-amber-500/60 bg-[var(--surface-glass)] p-5 shadow-[var(--shadow-soft)] backdrop-blur-xl space-y-3.5">
                  <div className="flex items-center gap-2 text-sm font-bold text-[var(--accent)]">
                    <AlertTriangle className="h-5 w-5" />
                    {SCENE_CAPTIONS.outcome.amberCaption[lang]}
                  </div>

                  {/* Case Packet Cube */}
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

                  {/* Travelling connector -> KVK / CSC Officer node */}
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

          {/* SCENE 5: RULES (5 question orbs -> YAML rule cube -> 3 verdicts + "Preliminary guidance only") */}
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
                {/* 5 Question Orbs */}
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

                {/* Rotating YAML Rule Cube */}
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

                {/* 3 Outputs */}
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

          {/* SCENE 6: TARGETS (4 metric monoliths labelled "Targets" + CTA + route links) */}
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

              {/* 4 Metric Monoliths */}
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

              {/* Final CTA + all 5 required route links */}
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
      </div>
    </div>
  );
}
