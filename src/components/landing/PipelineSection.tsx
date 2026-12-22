'use client';

import { Mic, Database, ShieldCheck, CheckCircle2, AlertTriangle, ArrowDown } from 'lucide-react';
import { ScrollReveal } from '@/components/ui/ScrollReveal';

const STEPS = [
  {
    num: '01',
    icon: Mic,
    title: 'Speak or type',
    desc: 'Voice or text in Marathi, Hindi, or English. Low ASR confidence prompts text fallback or officer handoff.',
  },
  {
    num: '02',
    icon: Database,
    title: 'Retrieve from curated official sources',
    desc: 'Pulls only dated passages from official publishers (PIB, RBI, ICAR, IMD, scheme portals) — never open-web guesses.',
  },
  {
    num: '03',
    icon: ShieldCheck,
    title: 'Verify across 4 mandatory gates',
    desc: 'Claims backed by passage? Source fresh? Sources agree? Confidence above threshold? All four must pass.',
  },
];

export function PipelineSection() {
  return (
    <section id="how-it-works" className="mx-auto max-w-[1200px] px-4 py-16 sm:py-24">
      <ScrollReveal>
        <div className="max-w-2xl space-y-3">
          <span className="text-xs font-semibold uppercase tracking-widest text-[var(--primary)]">
            How it works
          </span>
          <h2 className="font-[family-name:var(--font-display)] text-3xl font-bold text-[var(--fg)] sm:text-4xl">
            Every answer passes a 4-step verification gate.
          </h2>
          <p className="text-base text-[var(--fg-muted)]">
            No retrieved passage means no claim. No YAML rule means no eligibility verdict.
          </p>
        </div>
      </ScrollReveal>

      <div className="mt-10 grid gap-5 md:grid-cols-3">
        {STEPS.map((st, idx) => {
          const Icon = st.icon;
          return (
            <ScrollReveal key={st.num} delayMs={idx * 100}>
              <div className="glass-card flex h-full flex-col rounded-[var(--radius-card)] p-6">
                <div className="flex items-center justify-between">
                  <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[var(--primary-soft)] text-[var(--primary)]">
                    <Icon className="h-5 w-5" />
                  </div>
                  <span className="font-mono text-xs font-bold text-[var(--fg-subtle)]">{st.num}</span>
                </div>
                <h3 className="mt-5 text-lg font-bold text-[var(--fg)]">{st.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-[var(--fg-muted)]">{st.desc}</p>
              </div>
            </ScrollReveal>
          );
        })}
      </div>

      <div className="my-5 flex justify-center text-[var(--fg-subtle)]">
        <ArrowDown className="h-6 w-6" />
      </div>

      {/* Step 4: PASS vs FAIL branches */}
      <div className="grid gap-5 md:grid-cols-2">
        <ScrollReveal>
          <div className="rounded-[var(--radius-card)] border-2 border-emerald-500/40 bg-emerald-500/5 p-6">
            <div className="flex items-center gap-2 text-sm font-bold text-emerald-800 dark:text-emerald-300">
              <CheckCircle2 className="h-5 w-5" />
              04 · PASS — Answer with citation
            </div>
            <p className="mt-2 text-sm leading-relaxed text-[var(--fg-muted)]">
              Plain-language steps with source chip, last-updated date, ordered document checklist, and optional voice playback in your language.
            </p>
          </div>
        </ScrollReveal>

        <ScrollReveal delayMs={100}>
          <div className="rounded-[var(--radius-card)] border-2 border-amber-500/40 bg-[var(--accent-soft)] p-6">
            <div className="flex items-center gap-2 text-sm font-bold text-[var(--accent)]">
              <AlertTriangle className="h-5 w-5" />
              04 · FAIL — Escalate with Case Packet
            </div>
            <p className="mt-2 text-sm leading-relaxed text-[var(--fg-muted)]">
              If evidence is missing, stale, conflicting, or low-confidence, Bijuka abstains and compiles a structured Case Packet for a KVK / CSC officer.
            </p>
          </div>
        </ScrollReveal>
      </div>
    </section>
  );
}
