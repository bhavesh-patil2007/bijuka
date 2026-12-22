'use client';

import { useState, type FormEvent } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { motion, useReducedMotion } from 'framer-motion';
import { ArrowRight, Check, Mic, ShieldCheck } from 'lucide-react';
import { useApp } from '../AppProvider';
import { QUICK_PROMPTS, UI_COPY, pickText } from '@/lib/i18n';
import { HERO } from '@/lib/landing-content';
import { PhoneMockup } from './phone-mockup';

const EASE = [0.22, 1, 0.36, 1] as const;

export function Hero() {
  const { lang } = useApp();
  const router = useRouter();
  const reduce = useReducedMotion();
  const [q, setQ] = useState('');

  const go = (text: string) => {
    const query = text.trim();
    router.push(query ? `/copilot?q=${encodeURIComponent(query)}` : '/copilot');
  };

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    go(q);
  };

  const rise = (delay: number) =>
    reduce
      ? {}
      : {
          initial: { opacity: 0, y: 20 },
          animate: { opacity: 1, y: 0 },
          transition: { duration: 0.9, delay, ease: EASE },
        };

  return (
    <section className="relative isolate overflow-hidden pb-20 pt-10 sm:pt-16 lg:pb-28" aria-labelledby="hero-title">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
        <div className="aurora-mesh absolute -inset-[15%] opacity-80" />
        <div className="bg-furrows absolute inset-0" />
      </div>

      <div className="mx-auto grid max-w-[1200px] grid-cols-1 items-center gap-14 px-4 sm:px-6 lg:grid-cols-12 lg:gap-10">
        <div className="flex flex-col gap-7 lg:col-span-7">
          <motion.span
            {...rise(0)}
            className="inline-flex w-fit items-center gap-2 rounded-full border border-line bg-[var(--surface-glass)] px-3 py-1.5 text-xs font-semibold text-muted backdrop-blur"
          >
            <ShieldCheck className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
            {HERO.eyebrow}
          </motion.span>

          <motion.h1
            id="hero-title"
            {...rise(0.08)}
            lang={lang}
            className="font-display text-[2.6rem] leading-[1.08] text-balance text-foreground sm:text-6xl lg:text-[4.25rem]"
          >
            {UI_COPY.hero.title[lang]}
          </motion.h1>

          <motion.ul {...rise(0.16)} className="flex flex-wrap gap-2" aria-label="Principles">
            {HERO.trustChips.map((chip) => (
              <li
                key={chip}
                className="inline-flex items-center gap-1.5 rounded-full border border-primary/20 bg-primary-soft px-3 py-1.5 text-xs font-semibold text-primary"
              >
                <Check className="h-3.5 w-3.5" aria-hidden="true" />
                {chip}
              </li>
            ))}
          </motion.ul>

          <motion.p {...rise(0.22)} lang={lang} className="max-w-xl text-pretty text-lg leading-relaxed text-muted">
            {UI_COPY.hero.subtitle[lang]}
          </motion.p>

          <motion.div {...rise(0.3)} className="flex flex-col gap-3 sm:flex-row">
            <button
              type="button"
              onClick={() => go(q)}
              className="inline-flex min-h-13 items-center justify-center gap-2 rounded-full bg-primary px-7 py-3.5 text-base font-semibold text-primary-ink shadow-[var(--shadow-lift)] transition-colors hover:bg-primary-hover"
            >
              {HERO.primaryCta}
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
            <a
              href="#how-it-works"
              className="inline-flex min-h-13 items-center justify-center gap-2 rounded-full border border-line-strong bg-surface px-7 py-3.5 text-base font-semibold text-foreground transition-colors hover:border-primary"
            >
              {HERO.secondaryCta}
            </a>
          </motion.div>

          <motion.form {...rise(0.38)} onSubmit={onSubmit} className="flex flex-col gap-4" role="search">
            <div className="glass-card flex items-center gap-2 rounded-full p-2 pl-5">
              <label htmlFor="hero-ask" className="sr-only">
                {HERO.inputLabel}
              </label>
              <input
                id="hero-ask"
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder={HERO.inputPlaceholder}
                className="min-h-12 w-full min-w-0 bg-transparent text-base text-foreground placeholder:text-muted focus:outline-none"
                autoComplete="off"
              />
              <Link
                href="/copilot"
                aria-label={HERO.micLabel}
                className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-line bg-surface text-primary transition-colors hover:border-primary"
              >
                <Mic className="h-5 w-5" aria-hidden="true" />
              </Link>
              <button
                type="submit"
                aria-label={HERO.submitLabel}
                className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-primary text-primary-ink transition-colors hover:bg-primary-hover"
              >
                <ArrowRight className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>
            <div className="flex flex-col gap-2">
              <span className="text-xs font-semibold uppercase tracking-[0.14em] text-muted">{HERO.chipsLabel}</span>
              <div className="flex flex-wrap gap-2">
                {QUICK_PROMPTS.map((p) => {
                  const text = pickText(p.text, lang);
                  return (
                    <button
                      key={p.id}
                      type="button"
                      lang={lang}
                      onClick={() => go(text)}
                      className="min-h-12 rounded-full border border-line bg-surface px-4 py-2 text-left text-sm text-foreground transition-colors hover:border-primary hover:text-primary"
                    >
                      {text}
                    </button>
                  );
                })}
              </div>
            </div>
          </motion.form>
        </div>

        <motion.div
          className="lg:col-span-5"
          initial={reduce ? false : { opacity: 0, y: 40, rotate: -2 }}
          animate={{ opacity: 1, y: 0, rotate: 0 }}
          transition={{ duration: 1.2, delay: 0.25, ease: EASE }}
        >
          <PhoneMockup />
        </motion.div>
      </div>
    </section>
  );
}
