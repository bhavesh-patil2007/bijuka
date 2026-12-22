'use client';

import { useState } from 'react';
import Link from 'next/link';
import { CheckCircle2, AlertTriangle, ExternalLink, LifeBuoy } from 'lucide-react';
import { ScrollReveal } from '@/components/ui/ScrollReveal';

interface DemoItem {
  id: string;
  label: string;
  question: string;
  badge: 'VERIFIED' | 'STALE' | 'CONFLICT' | 'ABSTAINED';
  answer: string;
  steps: string[];
  citations: Array<{ title: string; date: string; url: string }>;
}

const DEMOS: DemoItem[] = [
  {
    id: 'pm-kisan',
    label: 'PM-KISAN instalment',
    question: 'Why has my PM-KISAN instalment not arrived?',
    badge: 'STALE',
    answer:
      'Common verified causes in Farmer Corner guidelines: (1) incomplete e-KYC (OTP or biometric), (2) Land Seeding status showing "NO", or (3) Aadhaar not NPCI-seeded for DBT.',
    steps: [
      'Check e-KYC, Land Seeding, and Aadhaar Bank Seeding at pmkisan.gov.in -> Know Your Status.',
      'Complete OTP/biometric e-KYC or submit NPCI mapping at your bank branch.',
    ],
    citations: [
      { title: 'PM-KISAN Operational Guidelines, MoA&FW (rev.)', date: '2020-03-29', url: 'https://pmkisan.gov.in' },
    ],
  },
  {
    id: 'kcc',
    label: 'KCC limit (3L vs 5L)',
    question: 'What is the KCC loan limit? Is it INR 3 lakh or 5 lakh?',
    badge: 'CONFLICT',
    answer:
      'Two official sources cite different limits. Rather than guessing, Bijuka displays BOTH citations and flags CON-001 so you can confirm conditions with your bank branch or KVK officer.',
    steps: [
      'Ask your bank branch which MISS/KCC limit conditions apply to your crop or allied activity.',
    ],
    citations: [
      { title: 'RBI Circular RBI/2025-26/193 (INR 3L)', date: '2026-01-13', url: 'https://www.rbi.org.in' },
      { title: 'PIB Backgrounder on KCC (INR 5L)', date: '2026-03-11', url: 'https://pib.gov.in' },
    ],
  },
  {
    id: 'pmfby',
    label: 'PMFBY crop loss',
    question: 'How do I report crop loss under PMFBY insurance?',
    badge: 'VERIFIED',
    answer:
      'For localized calamities (hailstorm, landslide, inundation, post-harvest loss), report within 72 hours via the Crop Insurance App, pmfby.gov.in, bank/CSC, or toll-free helpline 14447.',
    steps: [
      'Take geotagged photos and upload within 72 hours.',
      'Call 14447 with your policy receipt number.',
    ],
    citations: [
      { title: 'PMFBY Kharif-23 Operational Guidelines, GoI', date: '2024-11-06', url: 'https://pmfby.gov.in' },
    ],
  },
  {
    id: 'weather',
    label: 'Pune weather advisory',
    question: 'What is the weather advisory for Pune district?',
    badge: 'VERIFIED',
    answer:
      'Live district weather telemetry is fetched on demand in /weather with timestamped irrigation, spray, and fungal-risk advisories. Open Weather for real-time data.',
    steps: ['Check live temperature, humidity, wind, and precipitation before spraying.'],
    citations: [
      { title: 'Open-Meteo Live Weather Feed (IMD planned)', date: 'Live timestamp', url: 'https://open-meteo.com' },
    ],
  },
  {
    id: 'solar',
    label: 'Solar tractor subsidy',
    question: 'Am I eligible for the Maharashtra solar tractor subsidy 2026?',
    badge: 'ABSTAINED',
    answer:
      'No supporting official passage or YAML rule file exists in the current knowledge base for this scheme. Bijuka abstains safely instead of inventing eligibility and prepares a Case Packet for a KVK / CSC officer.',
    steps: ['Tap "Ask an officer" to escalate this question with a Case Packet.'],
    citations: [],
  },
];

export function InteractiveDemo() {
  const [activeId, setActiveId] = useState(DEMOS[0].id);
  const active = DEMOS.find((d) => d.id === activeId) || DEMOS[0];

  const badgeStyle =
    active.badge === 'VERIFIED'
      ? 'bg-emerald-500/15 text-emerald-800 dark:text-emerald-300 border-emerald-400/40'
      : active.badge === 'STALE'
      ? 'bg-[var(--accent-soft)] text-[var(--accent)] border-amber-400/50'
      : active.badge === 'CONFLICT'
      ? 'bg-orange-500/15 text-orange-800 dark:text-orange-300 border-orange-400/50'
      : 'bg-rose-500/15 text-rose-800 dark:text-rose-300 border-rose-400/50';

  return (
    <section className="mx-auto max-w-[1200px] px-4 py-16 sm:py-20">
      <ScrollReveal>
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="space-y-2 max-w-2xl">
            <span className="text-xs font-semibold uppercase tracking-widest text-[var(--primary)]">
              Sample answers
            </span>
            <h2 className="font-[family-name:var(--font-display)] text-3xl font-bold text-[var(--fg)] sm:text-4xl">
              See how Bijuka handles trust, conflicts, and abstention.
            </h2>
          </div>
          <span className="rounded-full border border-[var(--border)] bg-[var(--surface-muted)] px-3 py-1 text-xs font-semibold text-[var(--fg-muted)]">
            Illustrative sample answers
          </span>
        </div>
      </ScrollReveal>

      {/* Tabs */}
      <div className="mt-8 flex flex-wrap gap-2">
        {DEMOS.map((d) => (
          <button
            key={d.id}
            type="button"
            onClick={() => setActiveId(d.id)}
            className={`min-h-[44px] rounded-xl border px-4 text-xs font-semibold transition-colors ${
              activeId === d.id
                ? 'border-[var(--primary)] bg-[var(--primary)] text-[var(--primary-ink)]'
                : 'border-[var(--border)] bg-[var(--surface)] text-[var(--fg-muted)] hover:border-[var(--primary)]'
            }`}
          >
            {d.label}
          </button>
        ))}
      </div>

      {/* Card */}
      <div className="mt-5 glass-card rounded-[var(--radius-card)] p-6 sm:p-8 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm font-semibold text-[var(--fg-muted)]">&ldquo;{active.question}&rdquo;</p>
          <span className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-bold ${badgeStyle}`}>
            {active.badge === 'VERIFIED' ? (
              <CheckCircle2 className="h-3.5 w-3.5" />
            ) : (
              <AlertTriangle className="h-3.5 w-3.5" />
            )}
            {active.badge}
          </span>
        </div>

        <p className="text-base leading-relaxed text-[var(--fg)]">{active.answer}</p>

        <ol className="list-decimal list-inside space-y-1 text-sm text-[var(--fg-muted)]">
          {active.steps.map((s, i) => (
            <li key={i}>{s}</li>
          ))}
        </ol>

        {active.citations.length > 0 ? (
          <div className="flex flex-wrap gap-2.5 pt-2">
            {active.citations.map((c) => (
              <a
                key={c.title}
                href={c.url}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3.5 py-2 text-xs font-medium text-[var(--fg)] hover:border-[var(--primary)]"
              >
                <span>{c.title}</span>
                <span className="text-[var(--fg-subtle)]">({c.date} · sample)</span>
                <ExternalLink className="h-3 w-3 text-[var(--primary)]" />
              </a>
            ))}
          </div>
        ) : (
          <div className="pt-2">
            <Link
              href="/cases"
              className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-amber-400/60 bg-[var(--accent-soft)] px-4 text-sm font-semibold text-[var(--accent)]"
            >
              <LifeBuoy className="h-4 w-4" /> Ask an officer (Case Packet)
            </Link>
          </div>
        )}
      </div>
    </section>
  );
}
