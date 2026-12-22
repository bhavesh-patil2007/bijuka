'use client';

import { useRef, useState, type KeyboardEvent } from 'react';
import Link from 'next/link';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ArrowRight, Info, LifeBuoy } from 'lucide-react';
import { DEMO } from '@/lib/landing-content';
import { SectionHeading } from '../shared/section-heading';
import { Reveal } from '../shared/reveal';
import { SourceChip, StatusBadge } from '../shared/status-badge';

export function Demo() {
  const [active, setActive] = useState(0);
  const tabsRef = useRef<(HTMLButtonElement | null)[]>([]);
  const reduce = useReducedMotion();
  const answer = DEMO.answers[active];

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    const n = DEMO.answers.length;
    let next = active;
    if (e.key === 'ArrowRight') next = (active + 1) % n;
    else if (e.key === 'ArrowLeft') next = (active - 1 + n) % n;
    else return;
    e.preventDefault();
    setActive(next);
    tabsRef.current[next]?.focus();
  };

  return (
    <section className="mx-auto flex max-w-[1200px] flex-col gap-12 px-4 py-24 sm:px-6" aria-labelledby="demo-title">
      <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
        <SectionHeading id="demo-title" eyebrow={DEMO.eyebrow} title={DEMO.title} />
        <span className="inline-flex w-fit items-center gap-2 rounded-full border border-gold/40 bg-gold-soft px-3 py-1.5 text-xs font-semibold uppercase tracking-wider text-gold-ink">
          <Info className="h-3.5 w-3.5" aria-hidden="true" />
          {DEMO.sampleBadge}
        </span>
      </div>

      <Reveal className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div
          role="tablist"
          aria-label="Sample questions"
          onKeyDown={onKeyDown}
          className="flex gap-2 overflow-x-auto pb-1 lg:col-span-4 lg:flex-col lg:overflow-visible"
        >
          {DEMO.answers.map((a, i) => (
            <button
              key={a.id}
              ref={(el) => {
                tabsRef.current[i] = el;
              }}
              role="tab"
              id={`demo-tab-${a.id}`}
              aria-selected={active === i}
              aria-controls="demo-panel"
              tabIndex={active === i ? 0 : -1}
              onClick={() => setActive(i)}
              className={`flex min-h-12 shrink-0 items-center justify-between gap-3 rounded-2xl border px-4 py-3 text-left text-sm font-semibold transition-all ${
                active === i
                  ? 'border-primary bg-surface text-foreground shadow-[var(--shadow-soft)]'
                  : 'border-transparent text-muted hover:bg-surface hover:text-foreground'
              }`}
            >
              {a.tab}
              <ArrowRight
                className={`hidden h-4 w-4 transition-opacity lg:block ${active === i ? 'text-primary opacity-100' : 'opacity-0'}`}
                aria-hidden="true"
              />
            </button>
          ))}
        </div>

        <div
          id="demo-panel"
          role="tabpanel"
          aria-labelledby={`demo-tab-${answer.id}`}
          className="surface-card relative min-h-[420px] overflow-hidden rounded-[var(--radius-panel)] p-6 sm:p-8 lg:col-span-8"
        >
          <AnimatePresence mode="wait">
            <motion.div
              key={answer.id}
              initial={reduce ? false : { opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reduce ? undefined : { opacity: 0, y: -6 }}
              transition={{ duration: 0.35, ease: 'easeOut' }}
              className="flex flex-col gap-6"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <p className="max-w-md rounded-3xl rounded-bl-md bg-primary px-4 py-3 text-sm font-medium text-primary-ink">
                  {answer.question}
                </p>
                <StatusBadge status={answer.status} />
              </div>

              <p className="font-display text-xl leading-snug text-foreground sm:text-2xl">{answer.summary}</p>

              <ol className="flex flex-col gap-3">
                {answer.steps.map((s, i) => (
                  <li key={s} className="flex gap-3 text-base leading-relaxed text-foreground">
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-primary-soft text-xs font-bold text-primary">
                      {i + 1}
                    </span>
                    {s}
                  </li>
                ))}
              </ol>

              {answer.citations.length > 0 ? (
                <div className={`grid gap-3 ${answer.citations.length > 1 ? 'sm:grid-cols-2' : 'sm:max-w-xs'}`}>
                  {answer.citations.map((c) => (
                    <SourceChip
                      key={c.source}
                      source={c.source}
                      claim={'claim' in c ? c.claim : undefined}
                      updated={c.updated}
                      sourceLabel={DEMO.sourceLabel}
                      updatedLabel={DEMO.updatedLabel}
                    />
                  ))}
                </div>
              ) : null}

              {answer.note ? <p className="text-sm text-muted">{answer.note}</p> : null}

              <div className="flex flex-col gap-3 sm:flex-row">
                {answer.abstain ? (
                  <Link
                    href="/cases"
                    className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-gold px-5 text-sm font-semibold text-forest-950 transition-opacity hover:opacity-90"
                  >
                    <LifeBuoy className="h-4 w-4" aria-hidden="true" />
                    {DEMO.askOfficer}
                  </Link>
                ) : null}
                <Link
                  href={`/copilot?q=${encodeURIComponent(answer.question)}`}
                  className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full border border-line-strong px-5 text-sm font-semibold text-foreground transition-colors hover:border-primary"
                >
                  {DEMO.openCopilot}
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </div>

              <p className="border-t border-line pt-4 text-xs text-muted">{DEMO.sampleNote}</p>
            </motion.div>
          </AnimatePresence>
        </div>
      </Reveal>
    </section>
  );
}
