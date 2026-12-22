'use client';

import Link from 'next/link';
import type { MouseEvent, ReactNode } from 'react';
import { motion, useMotionValue, useReducedMotion, useSpring } from 'framer-motion';
import { ArrowUpRight, CheckCircle2, CloudSun, FlaskConical, FolderKanban, MessagesSquare, Scale, XCircle } from 'lucide-react';
import { FEATURES } from '@/lib/landing-content';
import { SectionHeading } from '../shared/section-heading';
import { Reveal } from '../shared/reveal';

const ICONS = {
  copilot: MessagesSquare,
  eligibility: Scale,
  weather: CloudSun,
  cases: FolderKanban,
  trust: FlaskConical,
} as const;

const SPANS: Record<string, string> = {
  copilot: 'lg:col-span-4 lg:row-span-1',
  eligibility: 'lg:col-span-2',
  weather: 'lg:col-span-2',
  cases: 'lg:col-span-2',
  trust: 'lg:col-span-2',
};

function Visual({ id }: { id: string }) {
  switch (id) {
    case 'copilot':
      return (
        <div className="flex flex-col gap-2" aria-hidden="true">
          <span className="ml-auto rounded-2xl rounded-br-sm bg-primary px-3 py-2 text-xs text-primary-ink deva">पीएम-किसान हप्ता?</span>
          <span className="flex w-fit items-center gap-2 rounded-2xl rounded-bl-sm border border-line bg-surface-muted px-3 py-2 text-xs text-foreground">
            <CheckCircle2 className="h-3.5 w-3.5 text-primary" />
            Source + date attached
          </span>
        </div>
      );
    case 'eligibility':
      return (
        <pre aria-hidden="true" className="overflow-hidden rounded-2xl border border-line bg-surface-muted p-3 font-mono text-[11px] leading-relaxed text-muted">
          {`scheme: KCC\nversion: v1\nrule: all(answers)\nresult: preliminary`}
        </pre>
      );
    case 'weather':
      return (
        <div aria-hidden="true" className="flex items-center justify-between rounded-2xl border border-line bg-surface-muted px-3 py-2.5 text-xs">
          <span className="font-semibold text-foreground">Pune · Agromet</span>
          <span className="font-mono text-muted">timestamped</span>
        </div>
      );
    case 'cases':
      return (
        <ul aria-hidden="true" className="flex flex-col gap-1.5 text-xs">
          {['Scheme', 'Answers given', 'Missing facts'].map((f) => (
            <li key={f} className="flex items-center justify-between rounded-xl border border-line bg-surface-muted px-3 py-1.5">
              <span className="text-foreground">{f}</span>
              <span className="h-1.5 w-10 rounded-full bg-line-strong" />
            </li>
          ))}
        </ul>
      );
    case 'trust':
      return (
        <div aria-hidden="true" className="flex flex-wrap gap-1.5">
          {['pass', 'pass', 'pass', 'fail', 'pass', 'pass'].map((s, i) => (
            <span
              key={i}
              className={`inline-flex items-center gap-1 rounded-full px-2 py-1 text-[10px] font-bold uppercase ${
                s === 'pass' ? 'bg-primary-soft text-primary' : 'bg-danger-soft text-danger'
              }`}
            >
              {s === 'pass' ? <CheckCircle2 className="h-3 w-3" /> : <XCircle className="h-3 w-3" />}
              {s}
            </span>
          ))}
        </div>
      );
    default:
      return null;
  }
}

function SpotlightCard({ children, className, href }: { children: ReactNode; className: string; href: string }) {
  const reduce = useReducedMotion();
  const rx = useSpring(useMotionValue(0), { stiffness: 120, damping: 20 });
  const ry = useSpring(useMotionValue(0), { stiffness: 120, damping: 20 });

  const onMove = (e: MouseEvent<HTMLAnchorElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - r.left;
    const y = e.clientY - r.top;
    e.currentTarget.style.setProperty('--mx', `${x}px`);
    e.currentTarget.style.setProperty('--my', `${y}px`);
    if (reduce) return;
    ry.set(((x / r.width) - 0.5) * 4);
    rx.set(-((y / r.height) - 0.5) * 4);
  };
  const onLeave = () => {
    rx.set(0);
    ry.set(0);
  };

  return (
    <motion.div style={{ rotateX: rx, rotateY: ry, transformPerspective: 900 }} className={className}>
      <Link
        href={href}
        onMouseMove={onMove}
        onMouseLeave={onLeave}
        className="group surface-card relative flex h-full flex-col gap-6 overflow-hidden rounded-[var(--radius-panel)] p-6 transition-shadow hover:shadow-[var(--shadow-lift)] sm:p-7"
      >
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-500 group-hover:opacity-100"
          style={{
            background:
              'radial-gradient(360px circle at var(--mx, 50%) var(--my, 50%), color-mix(in oklab, var(--gold) 18%, transparent), transparent 70%)',
          }}
        />
        {children}
      </Link>
    </motion.div>
  );
}

export function Bento() {
  return (
    <section className="mx-auto flex max-w-[1200px] flex-col gap-12 px-4 py-24 sm:px-6" aria-labelledby="features-title">
      <SectionHeading id="features-title" eyebrow={FEATURES.eyebrow} title={FEATURES.title} />
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-6">
        {FEATURES.items.map((f, i) => {
          const Icon = ICONS[f.id];
          return (
            <Reveal key={f.id} delay={0.06 * i} className={`${SPANS[f.id]} ${f.id === 'copilot' ? 'sm:col-span-2' : ''}`}>
              <SpotlightCard href={f.href} className="h-full">
                <div className="relative flex items-start justify-between">
                  <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-primary-soft text-primary">
                    <Icon className="h-6 w-6" aria-hidden="true" />
                  </span>
                  <ArrowUpRight className="h-5 w-5 text-muted transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-primary" aria-hidden="true" />
                </div>
                <div className="relative flex flex-col gap-2">
                  <h3 className={`font-display text-foreground ${f.id === 'copilot' ? 'text-3xl' : 'text-xl'}`}>{f.title}</h3>
                  <p className="leading-relaxed text-muted">{f.body}</p>
                </div>
                <div className="relative mt-auto">
                  <Visual id={f.id} />
                </div>
              </SpotlightCard>
            </Reveal>
          );
        })}
      </div>
    </section>
  );
}
