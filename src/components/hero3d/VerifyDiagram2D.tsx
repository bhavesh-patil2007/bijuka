'use client';

import { AlertTriangle, CheckCircle2, XCircle, GitFork } from 'lucide-react';
import { SCENE_CAPTIONS, type VerifySimulation } from './sceneData';
import type { Language } from '@/lib/i18n';

interface VerifyDiagram2DProps {
  mode: VerifySimulation;
  lang: Language;
  lite?: boolean;
}

export function VerifyDiagram2D({ mode, lang, lite = false }: VerifyDiagram2DProps) {
  const gates = SCENE_CAPTIONS.verify.gates;

  const gateState = (index: number): 'pass' | 'warn' | 'conflict' | 'fail' | 'blocked' => {
    if (mode === 'pass') return 'pass';
    if (mode === 'stale') return index === 1 ? 'warn' : 'pass';
    if (mode === 'conflict') return index === 2 ? 'conflict' : 'pass';
    // unsupported
    return index === 0 ? 'fail' : 'blocked';
  };

  const gateStyle = (state: ReturnType<typeof gateState>) => {
    switch (state) {
      case 'pass':
        return 'border-emerald-500/50 bg-emerald-500/10 text-emerald-900 dark:text-emerald-200';
      case 'warn':
        return 'border-amber-500/70 bg-amber-500/15 text-amber-950 dark:text-amber-200';
      case 'conflict':
        return 'border-orange-500/70 bg-orange-500/15 text-orange-950 dark:text-orange-200';
      case 'fail':
        return 'border-rose-500/70 bg-rose-500/15 text-rose-950 dark:text-rose-200';
      case 'blocked':
        return 'border-dashed border-[var(--border-strong)] bg-[var(--surface-muted)]/60 text-[var(--fg-subtle)] opacity-60';
    }
  };

  return (
    <div
      className={`rounded-2xl border border-[var(--border)] bg-[var(--surface)]/90 p-4 space-y-4 ${
        lite ? 'shadow-sm' : ''
      }`}
      aria-live="polite"
    >
      {/* 4 Gates row */}
      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
        {gates.map((g, i) => {
          const st = gateState(i);
          return (
            <div
              key={g.id}
              className={`relative rounded-xl border-2 px-3 py-3 text-center transition-all duration-300 ${gateStyle(
                st
              )}`}
            >
              <div className="flex items-center justify-center gap-1.5">
                {st === 'pass' && <CheckCircle2 className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />}
                {st === 'warn' && <AlertTriangle className="h-4 w-4 text-amber-600 dark:text-amber-400" />}
                {st === 'conflict' && <GitFork className="h-4 w-4 text-orange-600 dark:text-orange-400" />}
                {st === 'fail' && <XCircle className="h-4 w-4 text-rose-600 dark:text-rose-400" />}
                <span className="font-mono text-[10px] font-bold opacity-75">G{i + 1}</span>
              </div>
              <div className="mt-1 text-xs font-bold leading-snug">{g[lang]}</div>

              {/* Animated packet dot indicator */}
              {mode === 'pass' && (
                <span
                  aria-hidden="true"
                  className="mx-auto mt-2 block h-2 w-2 rounded-full bg-emerald-500 animate-pulse"
                />
              )}
              {mode === 'stale' && i === 1 && (
                <span className="mt-1.5 inline-block rounded-full bg-amber-500 px-2 py-0.5 font-mono text-[10px] font-bold text-white">
                  STALE
                </span>
              )}
              {mode === 'unsupported' && i === 0 && (
                <span className="mt-1.5 inline-block rounded-full bg-rose-600 px-2 py-0.5 font-mono text-[10px] font-bold text-white">
                  DISSOLVED
                </span>
              )}
            </div>
          );
        })}
      </div>

      {/* Packet split / outcome visualization */}
      {mode === 'conflict' && (
        <div className="flex flex-col items-center justify-center gap-2 rounded-xl border border-orange-400/50 bg-orange-500/10 p-3 sm:flex-row sm:gap-3">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-orange-500/50 bg-[var(--surface)] px-3.5 py-1.5 text-xs font-bold text-orange-900 dark:text-orange-200 shadow-sm whitespace-nowrap">
            <span className="h-2.5 w-2.5 rounded-full bg-orange-500 animate-pulse" />
            {SCENE_CAPTIONS.verify.conflictOrbs.rbi[lang]}
          </span>
          <span className="text-xs font-bold text-orange-700 dark:text-orange-300 leading-none">⇄</span>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-500/50 bg-[var(--surface)] px-3.5 py-1.5 text-xs font-bold text-amber-900 dark:text-amber-200 shadow-sm whitespace-nowrap">
            <span className="h-2.5 w-2.5 rounded-full bg-amber-500 animate-pulse" />
            {SCENE_CAPTIONS.verify.conflictOrbs.pib[lang]}
          </span>
        </div>
      )}

      {mode === 'stale' && (
        <div className="flex items-center justify-center gap-2 rounded-xl border border-amber-400/60 bg-[var(--accent-soft)] px-3 py-2 text-xs font-bold text-[var(--accent)]">
          <AlertTriangle className="h-4 w-4 shrink-0" />
          <span>{SCENE_CAPTIONS.verify.banners.stale[lang]}</span>
        </div>
      )}

      {mode === 'unsupported' && (
        <div className="flex items-center justify-center gap-2 rounded-xl border border-rose-400/60 bg-[var(--danger-soft)] px-3 py-2 text-xs font-bold text-[var(--danger)]">
          <XCircle className="h-4 w-4 shrink-0" />
          <span>{SCENE_CAPTIONS.verify.banners.unsupported[lang]}</span>
        </div>
      )}

      <p className="text-center text-xs font-medium text-[var(--fg-muted)]">
        {SCENE_CAPTIONS.verify.outcomes[mode][lang]}
      </p>
    </div>
  );
}
