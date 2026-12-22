'use client';

import { motion, useReducedMotion } from 'framer-motion';
import { CheckCircle2, Database, LifeBuoy, Mic, ShieldCheck, FileCheck2, type LucideIcon } from 'lucide-react';
import { PIPELINE } from '@/lib/landing-content';
import { SectionHeading } from '../shared/section-heading';

const ICONS: LucideIcon[] = [Mic, Database, ShieldCheck, FileCheck2];
const EASE = [0.22, 1, 0.36, 1] as const;

export function Pipeline() {
  const reduce = useReducedMotion();

  return (
    <section
      id="how-it-works"
      className="scroll-mt-24 border-y border-line bg-surface-muted/60"
      aria-labelledby="pipeline-title"
    >
      <div className="mx-auto flex max-w-[1200px] flex-col gap-14 px-4 py-24 sm:px-6">
        <SectionHeading id="pipeline-title" eyebrow={PIPELINE.eyebrow} title={PIPELINE.title} description={PIPELINE.description} />

        <div className="relative">
          <div aria-hidden="true" className="absolute left-7 top-7 bottom-7 w-px bg-line lg:left-7 lg:right-7 lg:top-7 lg:bottom-auto lg:h-px lg:w-auto" />
          <motion.div
            aria-hidden="true"
            className="absolute left-7 top-7 hidden h-px origin-left bg-primary lg:block"
            style={{ right: '1.75rem' }}
            initial={reduce ? false : { scaleX: 0 }}
            whileInView={{ scaleX: 1 }}
            viewport={{ once: true, margin: '-80px' }}
            transition={{ duration: 1.6, ease: EASE }}
          />
          <ol className="relative grid grid-cols-1 gap-8 lg:grid-cols-4 lg:gap-6">
            {PIPELINE.steps.map((step, i) => {
              const Icon = ICONS[i];
              return (
                <motion.li
                  key={step.title}
                  className="flex gap-5 lg:flex-col"
                  initial={reduce ? false : { opacity: 0, y: 16 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: '-60px' }}
                  transition={{ duration: 0.7, delay: 0.25 * i, ease: EASE }}
                >
                  <span className="relative flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border border-line bg-surface text-primary shadow-[var(--shadow-soft)]">
                    <Icon className="h-6 w-6" aria-hidden="true" />
                    <span className="sr-only">{`Step ${i + 1}`}</span>
                  </span>
                  <div className="flex flex-col gap-2">
                    <h3 className="font-display text-xl text-foreground">{step.title}</h3>
                    <p className="leading-relaxed text-muted">{step.body}</p>
                    {'checks' in step && step.checks ? (
                      <ul className="mt-1 flex flex-col gap-1.5">
                        {step.checks.map((c) => (
                          <li key={c} className="flex items-center gap-2 text-sm font-medium text-foreground">
                            <CheckCircle2 className="h-4 w-4 text-primary" aria-hidden="true" />
                            {c}
                          </li>
                        ))}
                      </ul>
                    ) : null}
                  </div>
                </motion.li>
              );
            })}
          </ol>
        </div>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          {[
            { ...PIPELINE.pass, tone: 'pass' as const, Icon: CheckCircle2 },
            { ...PIPELINE.fail, tone: 'fail' as const, Icon: LifeBuoy },
          ].map((b, i) => (
            <motion.div
              key={b.label}
              initial={reduce ? false : { opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-60px' }}
              transition={{ duration: 0.7, delay: 1 + 0.15 * i, ease: EASE }}
              className={`flex gap-4 rounded-[var(--radius-panel)] border p-6 sm:p-7 ${
                b.tone === 'pass' ? 'border-primary/30 bg-primary-soft' : 'border-warn/35 bg-warn-soft'
              }`}
            >
              <span
                className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl ${
                  b.tone === 'pass' ? 'bg-primary text-primary-ink' : 'bg-warn text-background'
                }`}
              >
                <b.Icon className="h-6 w-6" aria-hidden="true" />
              </span>
              <div className="flex flex-col gap-1.5">
                <span
                  className={`text-xs font-bold uppercase tracking-[0.18em] ${b.tone === 'pass' ? 'text-primary' : 'text-warn'}`}
                >
                  {b.label}
                </span>
                <h3 className="font-display text-xl text-foreground">{b.title}</h3>
                <p className="leading-relaxed text-muted">{b.body}</p>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
