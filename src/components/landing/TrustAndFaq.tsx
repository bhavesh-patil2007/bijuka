'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  MessageSquare,
  ClipboardCheck,
  CloudSun,
  BriefcaseMedical,
  ShieldCheck,
  Users,
  Landmark,
  UserCheck,
  ChevronDown,
  ArrowRight,
  CheckCircle2,
  Clock,
} from 'lucide-react';
import { SpotlightCard } from '@/components/ui/SpotlightCard';
import { ScrollReveal } from '@/components/ui/ScrollReveal';
import { CountUp } from '@/components/ui/CountUp';

const BEFORE_ITEMS = [
  'Scattered information across portals',
  'Language & literacy barriers',
  'Confusing, jargon-heavy rules',
  'Unclear document requirements',
  'Risk of unverified AI answers',
];

const WITH_ITEMS = [
  'One verified, source-cited pathway',
  'Voice in Marathi, Hindi, or English',
  'Deterministic YAML rule eligibility',
  'Ordered document checklist & steps',
  'Citations + human officer escalation',
];

const FEATURES = [
  { href: '/copilot', icon: MessageSquare, title: 'Verified Copilot', desc: 'Voice & text Q&A with dated citations, freshness checks, and abstain-first safety.' },
  { href: '/eligibility', icon: ClipboardCheck, title: 'Policy-as-Code Eligibility', desc: '5 simple questions evaluated by versioned YAML rules in Git — zero LLM guessing.' },
  { href: '/weather', icon: CloudSun, title: 'Live Agromet Weather', desc: 'Real-time district weather with timestamped irrigation, spray & disease guidance.' },
  { href: '/cases', icon: BriefcaseMedical, title: 'Case Packet Escalation', desc: 'Structured summaries handed to KVK / CSC officers when Bijuka is uncertain.' },
  { href: '/eval', icon: ShieldCheck, title: 'Trust Lab', desc: 'Live golden evaluation suite checking abstention, conflicts, and citation precision.' },
];

const FAQS = [
  {
    q: 'Is this a government service?',
    a: 'No. Bijuka is an independent hackathon prototype providing preliminary guidance only. Always verify and apply directly on official government portals (pmkisan.gov.in, pmfby.gov.in, rbi.org.in).',
  },
  {
    q: 'Where do answers come from?',
    a: 'From a curated, dated knowledge base referencing official publishers (PIB, RBI, ICAR, MoA&FW, scheme portals). Weather uses live Open-Meteo telemetry while IMD district integration is planned.',
  },
  {
    q: 'What happens when Bijuka is unsure?',
    a: 'It abstains instead of guessing, flags missing facts or conflicting sources (such as KCC INR 3L vs INR 5L), and offers to create a structured Case Packet for a KVK / CSC officer.',
  },
  {
    q: 'Does it store my documents?',
    a: 'No. Bijuka does not collect or store Aadhaar numbers, bank account details, or 7/12 land record files. Optional signed-in accounts store query/eligibility summaries and Case Packets in Supabase with Row-Level Security.',
  },
];

export function TrustAndFaq() {
  const [liveEval, setLiveEval] = useState<{
    invented: number;
    precision: number;
    total: number;
  } | null>(null);
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  useEffect(() => {
    fetch('/api/eval')
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d && typeof d.citationPrecision === 'number') {
          setLiveEval({
            invented: d.inventedEligibilityRate,
            precision: d.citationPrecision,
            total: d.total,
          });
        }
      })
      .catch(() => {});
  }, []);

  return (
    <>
      {/* 4. Before / With Bijuka */}
      <section className="border-y border-[var(--border)] bg-[var(--bg-subtle)] py-16 sm:py-20">
        <div className="mx-auto max-w-[1200px] px-4">
          <ScrollReveal>
            <h2 className="font-[family-name:var(--font-display)] text-3xl font-bold text-[var(--fg)] sm:text-4xl">
              From scattered guesses to provable trust.
            </h2>
          </ScrollReveal>
          <div className="mt-8 grid gap-6 md:grid-cols-2">
            <ScrollReveal>
              <div className="rounded-[var(--radius-card)] border border-[var(--border)] bg-[var(--surface)] p-6 space-y-3">
                <h3 className="text-sm font-bold uppercase tracking-wide text-[var(--fg-muted)]">
                  Before Bijuka
                </h3>
                <ul className="space-y-2.5 text-sm text-[var(--fg-muted)]">
                  {BEFORE_ITEMS.map((item) => (
                    <li key={item} className="flex items-start gap-2.5">
                      <span className="mt-1.5 h-2 w-2 rounded-full bg-[var(--accent)] shrink-0" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </ScrollReveal>

            <ScrollReveal delayMs={120}>
              <div className="rounded-[var(--radius-card)] border-2 border-[var(--primary)] bg-[var(--surface)] p-6 space-y-3 shadow-[var(--shadow-soft)]">
                <h3 className="text-sm font-bold uppercase tracking-wide text-[var(--primary)]">
                  With Bijuka
                </h3>
                <ul className="space-y-2.5 text-sm font-medium text-[var(--fg)]">
                  {WITH_ITEMS.map((item) => (
                    <li key={item} className="flex items-start gap-2.5">
                      <CheckCircle2 className="mt-0.5 h-4 w-4 text-[var(--primary)] shrink-0" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </ScrollReveal>
          </div>
        </div>
      </section>

      {/* 7. Feature Bento Grid */}
      <section className="mx-auto max-w-[1200px] px-4 py-16 sm:py-20">
        <ScrollReveal>
          <div className="space-y-2 max-w-2xl">
            <span className="text-xs font-semibold uppercase tracking-widest text-[var(--primary)]">
              Capabilities
            </span>
            <h2 className="font-[family-name:var(--font-display)] text-3xl font-bold text-[var(--fg)] sm:text-4xl">
              Core prototype modules.
            </h2>
          </div>
        </ScrollReveal>

        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map((f, idx) => {
            const Icon = f.icon;
            return (
              <ScrollReveal key={f.href} delayMs={idx * 60} className={idx === 0 ? 'lg:col-span-2' : ''}>
                <Link href={f.href} className="block h-full">
                  <SpotlightCard className="h-full p-6">
                    <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[var(--primary-soft)] text-[var(--primary)]">
                      <Icon className="h-5 w-5" />
                    </div>
                    <h3 className="mt-4 text-lg font-bold text-[var(--fg)]">{f.title}</h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-[var(--fg-muted)]">{f.desc}</p>
                    <span className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-[var(--primary)]">
                      Open <ArrowRight className="h-3.5 w-3.5" />
                    </span>
                  </SpotlightCard>
                </Link>
              </ScrollReveal>
            );
          })}
        </div>
      </section>

      {/* 8. Trust Lab Teaser */}
      <section className="border-y border-[var(--border)] bg-[var(--bg-subtle)] py-16 sm:py-20">
        <div className="mx-auto max-w-[1200px] px-4 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <span className="text-xs font-semibold uppercase tracking-widest text-[var(--primary)]">
                Trust Lab
              </span>
              <h2 className="mt-1 font-[family-name:var(--font-display)] text-3xl font-bold text-[var(--fg)]">
                Verification targets &amp; prototype suite.
              </h2>
            </div>
            <span className="rounded-full border border-[var(--border)] bg-[var(--surface)] px-3 py-1 text-xs font-semibold text-[var(--primary)]">
              {liveEval ? `Prototype suite: ${liveEval.total} checks (illustrative)` : 'Targets (pending live run)'}
            </span>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="glass-card rounded-[var(--radius-card)] p-5">
              <div className="text-xs font-medium text-[var(--fg-muted)]">Invented eligibility claims</div>
              <div className="mt-2 font-mono text-3xl font-bold text-[var(--primary)]">
                <CountUp target={liveEval ? liveEval.invented : 0} />
              </div>
              <div className="mt-1 text-[11px] text-[var(--fg-subtle)]">
                {liveEval ? 'prototype suite · target: 0' : 'target: 0'}
              </div>
            </div>

            <div className="glass-card rounded-[var(--radius-card)] p-5">
              <div className="text-xs font-medium text-[var(--fg-muted)]">Citation precision</div>
              <div className="mt-2 font-mono text-3xl font-bold text-[var(--primary)]">
                {liveEval ? <CountUp target={liveEval.precision} suffix="%" /> : '>= 90%'}
              </div>
              <div className="mt-1 text-[11px] text-[var(--fg-subtle)]">
                {liveEval ? 'prototype suite · target: >= 90%' : 'target: >= 90%'}
              </div>
            </div>

            <div className="glass-card rounded-[var(--radius-card)] p-5">
              <div className="text-xs font-medium text-[var(--fg-muted)]">Languages</div>
              <div className="mt-2 font-mono text-3xl font-bold text-[var(--fg)]">
                <CountUp target={3} />
              </div>
              <div className="mt-1 text-[11px] text-[var(--fg-subtle)]">EN · हिन्दी · मराठी</div>
            </div>

            <div className="glass-card rounded-[var(--radius-card)] p-5">
              <div className="text-xs font-medium text-[var(--fg-muted)]">Golden test set</div>
              <div className="mt-2 font-mono text-3xl font-bold text-[var(--fg)]">
                <CountUp target={150} />
              </div>
              <div className="mt-1 text-[11px] text-[var(--fg-subtle)]">targets (not field results)</div>
            </div>
          </div>
        </div>
      </section>

      {/* 9. Who it's for + 10. Languages & Channels */}
      <section className="mx-auto max-w-[1200px] px-4 py-16 sm:py-20 space-y-16">
        <div className="space-y-6">
          <h2 className="font-[family-name:var(--font-display)] text-3xl font-bold text-[var(--fg)]">
            Built for the people on the ground.
          </h2>
          <div className="grid gap-4 md:grid-cols-3">
            {[
              { icon: Users, title: 'Farmers', desc: 'Voice-first guidance in your own language with simple next steps and document checklists.' },
              { icon: Landmark, title: 'CSC operators', desc: 'Quick, source-cited preliminary checks before helping farmers submit official applications.' },
              { icon: UserCheck, title: 'KVK / agriculture officers', desc: 'Receive structured Case Packets with answers given and missing facts already captured.' },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.title} className="glass-card rounded-[var(--radius-card)] p-6 space-y-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--primary-soft)] text-[var(--primary)]">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="text-lg font-bold text-[var(--fg)]">{item.title}</h3>
                  <p className="text-sm text-[var(--fg-muted)]">{item.desc}</p>
                </div>
              );
            })}
          </div>
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          <div className="glass-card rounded-[var(--radius-card)] p-6 space-y-3">
            <h3 className="text-lg font-bold text-[var(--fg)]">Languages (live)</h3>
            <div className="flex flex-wrap gap-2">
              {['English (EN)', 'हिन्दी (Hindi)', 'मराठी (Marathi)'].map((l) => (
                <span key={l} className="inline-flex items-center gap-1.5 rounded-full bg-[var(--primary-soft)] px-3.5 py-1.5 text-xs font-semibold text-[var(--primary)]">
                  <CheckCircle2 className="h-3.5 w-3.5" /> {l}
                </span>
              ))}
            </div>
          </div>

          <div className="glass-card rounded-[var(--radius-card)] p-6 space-y-3">
            <h3 className="text-lg font-bold text-[var(--fg)]">Channels</h3>
            <div className="flex flex-wrap gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--primary-soft)] px-3.5 py-1.5 text-xs font-semibold text-[var(--primary)]">
                <CheckCircle2 className="h-3.5 w-3.5" /> Mobile-first PWA · Live
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border)] bg-[var(--surface-muted)] px-3.5 py-1.5 text-xs font-semibold text-[var(--fg-muted)]">
                <Clock className="h-3.5 w-3.5" /> WhatsApp · Coming soon
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border)] bg-[var(--surface-muted)] px-3.5 py-1.5 text-xs font-semibold text-[var(--fg-muted)]">
                <Clock className="h-3.5 w-3.5" /> IVR · Coming soon
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* 11. FAQ */}
      <section className="border-t border-[var(--border)] bg-[var(--bg-subtle)] py-16 sm:py-20">
        <div className="mx-auto max-w-[820px] px-4 space-y-6">
          <h2 className="font-[family-name:var(--font-display)] text-3xl font-bold text-[var(--fg)] text-center">
            Frequently asked questions
          </h2>
          <div className="space-y-3">
            {FAQS.map((item, idx) => {
              const open = openFaq === idx;
              return (
                <div key={item.q} className="glass-card rounded-2xl overflow-hidden">
                  <button
                    type="button"
                    onClick={() => setOpenFaq(open ? null : idx)}
                    aria-expanded={open}
                    className="flex min-h-[56px] w-full items-center justify-between gap-4 px-5 py-4 text-left text-sm font-bold text-[var(--fg)]"
                  >
                    <span>{item.q}</span>
                    <ChevronDown className={`h-4 w-4 shrink-0 transition-transform ${open ? 'rotate-180' : ''}`} />
                  </button>
                  {open && (
                    <div className="border-t border-[var(--border)] px-5 py-4 text-sm leading-relaxed text-[var(--fg-muted)]">
                      {item.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 12. Final CTA Band */}
      <section className="mx-auto max-w-[1200px] px-4 py-16 sm:py-20">
        <div className="rounded-[2rem] bg-[#14532d] px-6 py-12 text-center text-white shadow-[var(--shadow-lift)] sm:px-12">
          <h2 className="font-[family-name:var(--font-display)] text-3xl font-bold sm:text-4xl">
            Ask your next scheme question with proof.
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-sm text-emerald-100 sm:text-base">
            Every answer cites an official source and date — or escalates safely to a human officer.
          </p>
          <div className="mt-7 flex justify-center">
            <Link
              href="/copilot"
              className="inline-flex min-h-[52px] items-center gap-2 rounded-2xl bg-white px-7 text-sm font-bold text-[#14532d] shadow-md hover:bg-emerald-50"
            >
              Verify &amp; Ask <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
