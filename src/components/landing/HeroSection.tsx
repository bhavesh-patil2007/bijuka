'use client';

import { useCallback, useEffect, useState } from 'react';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import {
  Mic,
  ArrowRight,
  ShieldCheck,
  CheckCircle2,
  AlertTriangle,
  ExternalLink,
  Layers,
  ZapOff,
} from 'lucide-react';
import { useApp } from '@/components/AppProvider';
import { UI_COPY } from '@/lib/i18n';
import {
  detectQualityTier,
  TIER_STORAGE_KEY,
  type QualityReport,
} from '@/lib/qualityTier';
import { LiteFallback } from '@/components/hero3d/LiteFallback';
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
    note: 'e-KYC · Land Seeding · DBT',
    pos: 'lg:top-8 lg:right-2',
    badgeClass: 'bg-[var(--accent-soft)] text-[var(--accent)] border-amber-400/50',
  },
  {
    id: 'kcc',
    title: 'RBI/2025-26/193 · PIB',
    date: '2026-03-11',
    badge: 'CON-001',
    note: 'INR 3L vs INR 5L conflict shown',
    pos: 'lg:top-[44%] lg:-left-4',
    badgeClass: 'bg-orange-500/15 text-orange-800 dark:text-orange-300 border-orange-400/50',
  },
  {
    id: 'pmfby',
    title: 'pmfby.gov.in',
    date: '2024-11-06',
    badge: 'VERIFIED',
    note: 'Report crop loss within 72h',
    pos: 'lg:bottom-6 lg:right-6',
    badgeClass: 'bg-emerald-500/15 text-emerald-800 dark:text-emerald-300 border-emerald-400/50',
  },
];

export function HeroSection() {
  const { lang, theme } = useApp();
  const [report, setReport] = useState<QualityReport | null>(null);
  const [stats, setStats] = useState<Scene3DStats | null>(null);
  const [contextLost, setContextLost] = useState(false);
  const [parallax, setParallax] = useState({ x: 0, y: 0 });

  useEffect(() => {
    const r = detectQualityTier();
    setReport(r);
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

  const handleToggleLite = () => {
    if (!report) return;
    if (report.tier === 'LITE' && report.overridden) {
      window.localStorage.removeItem(TIER_STORAGE_KEY);
      setContextLost(false);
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
  }, []);

  const use3D = report && report.tier !== 'LITE' && !contextLost;
  const activeTierLabel = contextLost
    ? 'LITE (fallback)'
    : report?.tier === 'HIGH'
    ? '3D · HIGH'
    : report?.tier === 'MEDIUM'
    ? '3D · MEDIUM'
    : 'LITE MODE';

  return (
    <section
      aria-label="Hero"
      className="relative min-h-[640px] w-full overflow-hidden border-b border-[var(--border)] bg-[#eaf2e5] dark:bg-[#07130c] sm:min-h-[700px]"
    >
      {/* Background layer: procedural 3D farmland or LITE CSS/SVG parallax */}
      {use3D ? (
        <FarmlandCanvas
          tier={report.tier as 'HIGH' | 'MEDIUM'}
          dark={theme === 'dark'}
          onStats={setStats}
          onContextLost={handleContextLost}
        />
      ) : (
        <LiteFallback />
      )}

      {/* Subtle top-left scrim for guaranteed WCAG contrast on DOM copy */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#f6f8f4]/80 via-[#f6f8f4]/40 to-transparent dark:from-[#07130c]/85 dark:via-[#07130c]/55 dark:to-transparent"
      />

      {/* Top utility bar inside Scene 0: tier badge + Skip 3D / Lite mode button */}
      <div className="relative z-20 mx-auto flex max-w-[1200px] items-center justify-end gap-2 px-4 pt-4">
        <span
          className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border)] bg-[var(--surface-glass)] px-3 py-1 text-[11px] font-mono font-semibold text-[var(--fg-muted)] backdrop-blur-md"
          title={report ? `Reasons: ${report.reasons.join(', ')}` : 'Detecting quality tier'}
        >
          <Layers className="h-3 w-3 text-[var(--primary)]" />
          {activeTierLabel}
          {stats ? ` · ${stats.drawCalls} dc · ${stats.triangles} tris` : ''}
        </span>

        <button
          type="button"
          onClick={handleToggleLite}
          className="inline-flex min-h-[36px] items-center gap-1.5 rounded-full border border-[var(--border-strong)] bg-[var(--surface-glass)] px-3.5 py-1 text-xs font-semibold text-[var(--fg)] backdrop-blur-md transition-colors hover:border-[var(--primary)]"
        >
          <ZapOff className="h-3.5 w-3.5 text-[var(--primary)]" />
          {report?.tier === 'LITE' && report.overridden ? 'Enable 3D view' : 'Skip 3D / Lite mode'}
        </button>
      </div>

      {/* Main DOM content above the canvas */}
      <div className="relative z-10 mx-auto grid max-w-[1200px] items-center gap-10 px-4 pb-16 pt-8 sm:pb-20 sm:pt-12 lg:grid-cols-12">
        {/* Left: Headline, Subhead, CTA */}
        <div className="space-y-6 lg:col-span-6">
          <div className="inline-flex items-center gap-2 rounded-full border border-[var(--border)] bg-[var(--surface-glass)] px-3.5 py-1.5 text-xs font-semibold text-[var(--primary)] backdrop-blur-md">
            <ShieldCheck className="h-3.5 w-3.5" />
            {UI_COPY.hero.badge[lang]}
          </div>

          <h1 className="font-[family-name:var(--font-display)] text-4xl font-bold leading-[1.08] tracking-tight text-[var(--fg)] sm:text-6xl">
            {UI_COPY.hero.title[lang]}
          </h1>

          <p className="max-w-xl text-base leading-relaxed text-[var(--fg-muted)] sm:text-lg">
            {UI_COPY.hero.subtitle[lang]}
          </p>

          <div className="flex flex-wrap items-center gap-3">
            <Link
              href="/copilot"
              className="inline-flex min-h-[52px] items-center justify-center gap-2 rounded-2xl bg-[var(--primary)] px-6 text-sm font-bold text-[var(--primary-ink)] shadow-md transition-colors hover:bg-[var(--primary-hover)]"
            >
              Verify &amp; Ask
              <ArrowRight className="h-4 w-4" />
            </Link>

            <a
              href="#how-it-works"
              className="inline-flex min-h-[52px] items-center justify-center rounded-2xl border border-[var(--border-strong)] bg-[var(--surface-glass)] px-5 text-sm font-semibold text-[var(--fg)] backdrop-blur-md hover:border-[var(--primary)]"
            >
              See how it&apos;s verified
            </a>
          </div>

          <div className="flex flex-wrap gap-2 pt-1">
            {['Official sources only', 'Abstain-first', 'Rules decide eligibility'].map((chip) => (
              <span
                key={chip}
                className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border)] bg-[var(--surface-glass)] px-3 py-1 text-xs font-medium text-[var(--fg-muted)] backdrop-blur-md"
              >
                <CheckCircle2 className="h-3.5 w-3.5 text-[var(--primary)]" />
                {chip}
              </span>
            ))}
          </div>
        </div>

        {/* Right: Mic Orb with ripple rings + Floating Citation Cards with pointer parallax */}
        <div className="relative flex min-h-[300px] items-center justify-center lg:col-span-6 lg:min-h-[380px]">
          {/* Concentric ripple rings + Mic Orb */}
          <div
            className="relative flex items-center justify-center transition-transform duration-300 ease-out"
            style={{ transform: `translate3d(${parallax.x * 0.45}px, ${parallax.y * 0.45}px, 0)` }}
          >
            <span
              aria-hidden="true"
              className="absolute h-44 w-44 rounded-full border border-[var(--primary)]/25 animate-ping [animation-duration:3.2s]"
            />
            <span
              aria-hidden="true"
              className="absolute h-36 w-36 rounded-full border border-[var(--primary)]/35"
            />
            <span
              aria-hidden="true"
              className="absolute h-28 w-28 rounded-full bg-[var(--primary)]/12 backdrop-blur-sm"
            />
            <Link
              href="/copilot"
              aria-label="Open voice Copilot"
              className="relative z-10 flex h-20 w-20 flex-col items-center justify-center rounded-full bg-[var(--primary)] text-[var(--primary-ink)] shadow-[var(--shadow-lift)] transition-transform hover:scale-105"
            >
              <Mic className="h-8 w-8" />
            </Link>
          </div>

          {/* Floating citation cards (desktop layered, mobile stacked cleanly below) */}
          <div className="hidden lg:block">
            {FLOATING_CITATIONS.map((c, idx) => (
              <div
                key={c.id}
                className={`absolute ${c.pos} w-[235px] rounded-2xl border border-[var(--border)] bg-[var(--surface-glass)] p-3.5 shadow-[var(--shadow-soft)] backdrop-blur-xl transition-transform duration-300 ease-out`}
                style={{
                  transform: `translate3d(${parallax.x * (idx === 1 ? -0.55 : 0.75)}px, ${
                    parallax.y * (idx === 0 ? -0.5 : 0.65)
                  }px, 0)`,
                }}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1 text-xs font-bold text-[var(--fg)]">
                    {c.title}
                    <ExternalLink className="h-3 w-3 text-[var(--primary)]" />
                  </span>
                  <span className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-bold ${c.badgeClass}`}>
                    {c.badge === 'VERIFIED' ? (
                      <CheckCircle2 className="h-2.5 w-2.5" />
                    ) : (
                      <AlertTriangle className="h-2.5 w-2.5" />
                    )}
                    {c.badge}
                  </span>
                </div>
                <p className="mt-1.5 text-[11px] text-[var(--fg-muted)]">{c.note}</p>
                <div className="mt-1 font-mono text-[10px] text-[var(--fg-subtle)]">
                  Updated: {c.date}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Mobile citation cards strip (360px friendly) */}
        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3 lg:hidden">
          {FLOATING_CITATIONS.map((c) => (
            <div
              key={c.id}
              className="rounded-2xl border border-[var(--border)] bg-[var(--surface-glass)] p-3 backdrop-blur-md"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold text-[var(--fg)]">{c.title}</span>
                <span className={`rounded-full border px-2 py-0.5 text-[10px] font-bold ${c.badgeClass}`}>
                  {c.badge}
                </span>
              </div>
              <p className="mt-1 text-[11px] text-[var(--fg-muted)]">
                {c.note} · <span className="font-mono">{c.date}</span>
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
