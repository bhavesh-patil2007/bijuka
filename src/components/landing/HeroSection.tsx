'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Mic, ArrowRight, ShieldCheck, CheckCircle2, ExternalLink } from 'lucide-react';
import { useApp } from '@/components/AppProvider';
import { UI_COPY } from '@/lib/i18n';
import { AuroraBackground } from '@/components/ui/AuroraBackground';
import { BlurText } from '@/components/ui/BlurText';

export function HeroSection() {
  const router = useRouter();
  const { lang } = useApp();
  const [query, setQuery] = useState('');

  const handleAsk = (e: React.FormEvent) => {
    e.preventDefault();
    const target = query.trim()
      ? `/copilot?q=${encodeURIComponent(query.trim())}`
      : '/copilot';
    router.push(target);
  };

  return (
    <section className="relative overflow-hidden border-b border-[var(--border)]">
      <AuroraBackground />

      <div className="mx-auto grid max-w-[1200px] items-center gap-12 px-4 py-14 sm:py-20 lg:grid-cols-12">
        {/* Left column */}
        <div className="space-y-6 lg:col-span-7">
          <div className="inline-flex items-center gap-2 rounded-full border border-[var(--border)] bg-[var(--primary-soft)] px-3.5 py-1.5 text-xs font-semibold text-[var(--primary)]">
            <ShieldCheck className="h-3.5 w-3.5" />
            {UI_COPY.hero.badge[lang]}
          </div>

          <BlurText
            as="h1"
            text={UI_COPY.hero.title[lang]}
            className="font-[family-name:var(--font-display)] text-4xl font-bold leading-[1.08] tracking-tight text-[var(--fg)] sm:text-6xl"
          />

          <p className="max-w-2xl text-base leading-relaxed text-[var(--fg-muted)] sm:text-lg">
            {UI_COPY.hero.subtitle[lang]}
          </p>

          {/* Deep-link input with mic button */}
          <form onSubmit={handleAsk} className="flex flex-col gap-3 sm:flex-row max-w-xl">
            <div className="relative flex-1">
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Ask in Marathi, Hindi or English"
                aria-label="Ask in Marathi, Hindi or English"
                className="w-full min-h-[54px] rounded-2xl border border-[var(--border-strong)] bg-[var(--surface)] px-4 pr-12 text-sm text-[var(--fg)] shadow-sm placeholder:text-[var(--fg-subtle)] focus:border-[var(--primary)] focus:outline-none"
              />
              <Link
                href="/copilot"
                aria-label="Open voice input in Copilot"
                className="absolute right-2 top-1/2 -translate-y-1/2 flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--primary-soft)] text-[var(--primary)] hover:opacity-90"
              >
                <Mic className="h-4 w-4" />
              </Link>
            </div>
            <button
              type="submit"
              className="inline-flex min-h-[54px] items-center justify-center gap-2 rounded-2xl bg-[var(--primary)] px-6 text-sm font-semibold text-[var(--primary-ink)] shadow-sm transition-colors hover:bg-[var(--primary-hover)]"
            >
              Verify &amp; Ask
              <ArrowRight className="h-4 w-4" />
            </button>
          </form>

          <div className="flex flex-wrap items-center gap-4 text-sm">
            <a
              href="#how-it-works"
              className="font-semibold text-[var(--primary)] underline underline-offset-4 hover:opacity-80"
            >
              See how it&apos;s verified
            </a>
          </div>

          {/* 3 Trust Chips */}
          <div className="flex flex-wrap gap-2 pt-1">
            {['Official sources only', 'Abstain-first', 'Rules decide eligibility'].map((chip) => (
              <span
                key={chip}
                className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border)] bg-[var(--surface)] px-3 py-1 text-xs font-medium text-[var(--fg-muted)]"
              >
                <CheckCircle2 className="h-3.5 w-3.5 text-[var(--primary)]" />
                {chip}
              </span>
            ))}
          </div>
        </div>

        {/* Right column: Marathi Phone Mockup */}
        <div className="flex justify-center lg:col-span-5 lg:justify-end">
          <div className="w-full max-w-[340px] rounded-[2.25rem] border-[6px] border-[#102016] bg-[var(--surface)] p-4 shadow-[var(--shadow-lift)] dark:border-[#1e3d2b]">
            <div className="mx-auto mb-3 h-1.5 w-16 rounded-full bg-[var(--border-strong)]" />
            <div className="space-y-3">
              <div className="flex items-center justify-between text-[11px] font-semibold text-[var(--fg-muted)]">
                <span>Bijuka · मराठी</span>
                <span className="rounded-full bg-[var(--primary-soft)] px-2 py-0.5 text-[var(--primary)]">
                  VERIFIED
                </span>
              </div>

              <div className="ml-auto max-w-[85%] rounded-2xl rounded-tr-sm bg-[var(--primary)] px-3.5 py-2.5 text-xs font-medium text-[var(--primary-ink)]">
                माझा पीएम-किसान हप्ता का आला नाही?
              </div>

              <div className="rounded-2xl rounded-tl-sm border border-[var(--border)] bg-[var(--surface-muted)] p-3.5 space-y-2.5">
                <p className="text-xs leading-relaxed text-[var(--fg)]">
                  अधिकृत मार्गदर्शक तत्त्वांनुसार तीन मुख्य कारणे असू शकतात: (1) ई-केवायसी अपूर्ण, (2) 7/12 लँड सीडिंग &ldquo;NO&rdquo;, किंवा (3) बँक खात्यात आधार-NPCI (DBT) सीडिंग सुरू नसणे.
                </p>
                <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border)] pt-2 text-[10px]">
                  <span className="inline-flex items-center gap-1 font-semibold text-[var(--primary)]">
                    pmkisan.gov.in <ExternalLink className="h-2.5 w-2.5" />
                  </span>
                  <span className="rounded bg-[var(--accent-soft)] px-1.5 py-0.5 font-semibold text-[var(--accent)]">
                    2020-03-29 · STALE
                  </span>
                </div>
              </div>

              <div className="flex items-center justify-center gap-2 rounded-xl bg-[var(--primary-soft)] py-2.5 text-xs font-semibold text-[var(--primary)]">
                <Mic className="h-3.5 w-3.5" /> बोलण्यासाठी दाबा
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
