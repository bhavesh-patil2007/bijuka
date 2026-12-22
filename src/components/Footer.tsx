'use client';

import Link from 'next/link';
import { Sprout } from 'lucide-react';
import { useApp } from './AppProvider';
import { LANGUAGE_LABELS, UI_COPY, type Language } from '@/lib/i18n';

export function Footer() {
  const { lang, setLang } = useApp();
  const langs: Language[] = ['en', 'hi', 'mr'];

  return (
    <footer className="border-t border-[var(--border)] bg-[var(--surface-muted)] py-10 text-sm text-[var(--fg-muted)]">
      <div className="mx-auto max-w-[1200px] px-4 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-6">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[var(--primary)] text-[var(--primary-ink)]">
              <Sprout className="h-4 w-4" />
            </div>
            <span className="font-bold text-[var(--fg)]">Bijuka</span>
          </div>

          <div className="flex flex-wrap items-center gap-5 text-xs font-medium">
            <Link href="/copilot" className="hover:text-[var(--primary)]">{UI_COPY.nav.copilot[lang]}</Link>
            <Link href="/eligibility" className="hover:text-[var(--primary)]">{UI_COPY.nav.eligibility[lang]}</Link>
            <Link href="/weather" className="hover:text-[var(--primary)]">{UI_COPY.nav.weather[lang]}</Link>
            <Link href="/cases" className="hover:text-[var(--primary)]">{UI_COPY.nav.cases[lang]}</Link>
            <Link href="/eval" className="hover:text-[var(--primary)]">{UI_COPY.nav.eval[lang]}</Link>
          </div>

          <div className="flex items-center gap-1 rounded-lg border border-[var(--border)] bg-[var(--surface)] p-0.5">
            {langs.map((l) => (
              <button
                key={l}
                type="button"
                onClick={() => setLang(l)}
                className={`rounded-md px-2 py-1 text-xs font-semibold ${
                  lang === l ? 'bg-[var(--primary)] text-[var(--primary-ink)]' : 'text-[var(--fg-muted)]'
                }`}
              >
                {LANGUAGE_LABELS[l].short}
              </button>
            ))}
          </div>
        </div>

        <div className="border-t border-[var(--border)] pt-5 text-center text-xs space-y-1.5">
          <p className="font-semibold text-[var(--fg)]">
            Bijuka - Team Ai_larpers (ID 257) - AG-07 - TechFiesta&apos;27, SCTR&apos;s PICT Pune
          </p>
          <p className="text-[var(--fg-muted)] max-w-3xl mx-auto">
            Preliminary guidance only - not a final government decision. Always verify and apply on official portals (pmkisan.gov.in, pmfby.gov.in, rbi.org.in).
          </p>
        </div>
      </div>
    </footer>
  );
}
