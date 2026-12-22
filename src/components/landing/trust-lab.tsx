'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { animate, useInView, useReducedMotion } from 'framer-motion';
import { ArrowRight, Target } from 'lucide-react';
import { TRUST_LAB } from '@/lib/landing-content';
import { Reveal } from '../shared/reveal';

function CountTo({ value }: { value: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, margin: '-60px' });
  const reduce = useReducedMotion();
  const [display, setDisplay] = useState(value);

  useEffect(() => {
    if (!inView || reduce || value === 0) return;
    const controls = animate(0, value, {
      duration: 1.4,
      ease: [0.22, 1, 0.36, 1],
      onUpdate: (v) => setDisplay(Math.round(v)),
    });
    return () => controls.stop();
  }, [inView, reduce, value]);

  return <span ref={ref}>{display}</span>;
}

export function TrustLab() {
  return (
    <section className="px-3 py-6" aria-labelledby="trust-title">
      <div className="relative mx-auto max-w-[1240px] overflow-hidden rounded-[2rem] bg-forest-950 text-forest-50">
        <div aria-hidden="true" className="bg-furrows absolute inset-0 opacity-60" />
        <div className="relative flex flex-col gap-12 px-6 py-16 sm:px-10 lg:py-20">
          <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <Reveal className="flex max-w-xl flex-col gap-4">
              <span className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-wheat">
                <span aria-hidden="true" className="h-px w-6 bg-wheat" />
                {TRUST_LAB.eyebrow}
              </span>
              <h2 id="trust-title" className="font-display text-3xl leading-tight text-balance sm:text-5xl">
                {TRUST_LAB.title}
              </h2>
              <p className="text-pretty text-base leading-relaxed text-forest-200 sm:text-lg">{TRUST_LAB.description}</p>
            </Reveal>
            <span className="inline-flex w-fit items-center gap-2 rounded-full border border-wheat/40 bg-wheat/10 px-3 py-1.5 text-xs font-bold uppercase tracking-wider text-wheat">
              <Target className="h-3.5 w-3.5" aria-hidden="true" />
              {TRUST_LAB.badge}
            </span>
          </div>

          <ul className="grid grid-cols-2 gap-px overflow-hidden rounded-3xl border border-forest-50/10 bg-forest-50/10 lg:grid-cols-4">
            {TRUST_LAB.metrics.map((m, i) => (
              <li key={m.label} className="bg-forest-950">
                <Reveal delay={0.08 * i} className="flex h-full flex-col gap-3 p-6 sm:p-8">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-wheat/80">Target</span>
                  <span className="font-display text-5xl text-forest-50 sm:text-6xl">
                    {m.prefix}
                    <CountTo value={m.value} />
                    {m.suffix}
                  </span>
                  <span className="text-sm leading-relaxed text-forest-200">{m.label}</span>
                </Reveal>
              </li>
            ))}
          </ul>

          <Link
            href="/eval"
            className="inline-flex min-h-12 w-fit items-center gap-2 rounded-full bg-forest-50 px-6 text-sm font-semibold text-forest-950 transition-opacity hover:opacity-90"
          >
            {TRUST_LAB.cta}
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </section>
  );
}
