import { Check, X } from 'lucide-react';
import { BEFORE_AFTER } from '@/lib/landing-content';
import { Reveal } from '../shared/reveal';
import { SectionHeading } from '../shared/section-heading';

export function BeforeAfter() {
  const { before, after } = BEFORE_AFTER;
  return (
    <section className="mx-auto flex max-w-[1200px] flex-col gap-12 px-4 py-24 sm:px-6" aria-labelledby="ba-title">
      <SectionHeading id="ba-title" eyebrow={BEFORE_AFTER.eyebrow} title={BEFORE_AFTER.title} />
      <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
        <Reveal className="flex flex-col gap-6 rounded-[var(--radius-panel)] border border-dashed border-line-strong bg-surface-muted p-7 sm:p-9">
          <h3 className="text-sm font-semibold uppercase tracking-[0.16em] text-muted">{before.label}</h3>
          <ul className="flex flex-col gap-4">
            {before.items.map((item) => (
              <li key={item} className="flex gap-3 text-base text-muted">
                <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-line-strong">
                  <X className="h-3.5 w-3.5" aria-hidden="true" />
                </span>
                {item}
              </li>
            ))}
          </ul>
        </Reveal>
        <Reveal delay={0.12} className="surface-card relative flex flex-col gap-6 overflow-hidden rounded-[var(--radius-panel)] p-7 sm:p-9">
          <div aria-hidden="true" className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-primary via-gold to-primary" />
          <h3 className="text-sm font-semibold uppercase tracking-[0.16em] text-primary">{after.label}</h3>
          <ul className="flex flex-col gap-4">
            {after.items.map((item) => (
              <li key={item} className="flex gap-3 text-base font-medium text-foreground">
                <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary text-primary-ink">
                  <Check className="h-3.5 w-3.5" aria-hidden="true" />
                </span>
                {item}
              </li>
            ))}
          </ul>
        </Reveal>
      </div>
    </section>
  );
}
