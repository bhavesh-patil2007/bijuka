import Link from 'next/link';
import { ArrowRight, Plus } from 'lucide-react';
import { FAQ, FINAL_CTA } from '@/lib/landing-content';
import { Reveal } from '../shared/reveal';
import { SectionHeading } from '../shared/section-heading';

export function FaqCta() {
  return (
    <>
      <section className="mx-auto grid max-w-[1200px] grid-cols-1 gap-10 px-4 py-24 sm:px-6 lg:grid-cols-12" aria-labelledby="faq-title">
        <div className="lg:col-span-4">
          <SectionHeading id="faq-title" eyebrow={FAQ.eyebrow} title={FAQ.title} />
        </div>
        <Reveal className="flex flex-col gap-3 lg:col-span-8">
          {FAQ.items.map((item) => (
            <details key={item.q} className="group surface-card rounded-3xl px-6 py-2 open:shadow-[var(--shadow-soft)]">
              <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 font-display text-lg text-foreground [&::-webkit-details-marker]:hidden">
                {item.q}
                <Plus className="h-5 w-5 shrink-0 text-primary transition-transform duration-300 group-open:rotate-45" aria-hidden="true" />
              </summary>
              <p className="pb-4 leading-relaxed text-muted">{item.a}</p>
            </details>
          ))}
        </Reveal>
      </section>

      <section className="px-4 pb-24 sm:px-6" aria-labelledby="cta-title">
        <Reveal className="relative mx-auto flex max-w-[1200px] flex-col items-center gap-6 overflow-hidden rounded-[2rem] border border-line bg-primary-soft px-6 py-16 text-center sm:py-20">
          <div aria-hidden="true" className="bg-furrows absolute inset-0" />
          <h2 id="cta-title" className="relative max-w-2xl font-display text-4xl leading-tight text-balance text-foreground sm:text-5xl">
            {FINAL_CTA.title}
          </h2>
          <p className="relative max-w-lg text-pretty text-lg leading-relaxed text-muted">{FINAL_CTA.body}</p>
          <div className="relative flex flex-col gap-3 sm:flex-row">
            <Link
              href="/copilot"
              className="inline-flex min-h-13 items-center justify-center gap-2 rounded-full bg-primary px-7 text-base font-semibold text-primary-ink shadow-[var(--shadow-lift)] transition-colors hover:bg-primary-hover"
            >
              {FINAL_CTA.primary}
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            <Link
              href="/eligibility"
              className="inline-flex min-h-13 items-center justify-center rounded-full border border-line-strong bg-surface px-7 text-base font-semibold text-foreground transition-colors hover:border-primary"
            >
              {FINAL_CTA.secondary}
            </Link>
          </div>
        </Reveal>
      </section>
    </>
  );
}
