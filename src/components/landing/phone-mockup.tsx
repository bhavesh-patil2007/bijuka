import { CheckCircle2, LifeBuoy, Mic, Volume2 } from 'lucide-react';
import { HERO } from '@/lib/landing-content';
import { SourceChip, StatusBadge } from '../shared/status-badge';

export function PhoneMockup() {
  const p = HERO.phone;
  return (
    <div className="relative mx-auto w-full max-w-[340px]">
      <div className="rounded-[2.75rem] border border-line-strong bg-surface p-2.5 shadow-[var(--shadow-lift)]">
        <div className="relative flex flex-col gap-3 overflow-hidden rounded-[2.25rem] bg-background p-4 pt-8" lang="mr">
          <div aria-hidden="true" className="absolute left-1/2 top-2.5 h-5 w-24 -translate-x-1/2 rounded-full bg-foreground/90" />

          <div className="flex items-center justify-between">
            <span className="font-display text-base font-semibold text-foreground">Bijuka</span>
            <span className="rounded-full border border-gold/40 bg-gold-soft px-2 py-0.5 font-sans text-[10px] font-semibold uppercase tracking-wider text-gold-ink" lang="en">
              {p.sampleLabel}
            </span>
          </div>

          <div className="ml-auto max-w-[85%] rounded-3xl rounded-br-md bg-primary px-4 py-2.5 text-sm text-primary-ink deva">
            {p.question}
          </div>

          <div className="flex flex-col gap-3 rounded-3xl rounded-bl-md border border-line bg-surface p-4 shadow-[var(--shadow-soft)]">
            <div className="flex items-center justify-between gap-2" lang="en">
              <StatusBadge status="VERIFIED" />
            </div>
            <p className="deva text-sm font-semibold text-foreground">{p.answerTitle}</p>
            <ul className="flex flex-col gap-2">
              {p.steps.map((s) => (
                <li key={s} className="deva flex gap-2 text-[13px] text-foreground">
                  <CheckCircle2 className="mt-1 h-3.5 w-3.5 shrink-0 text-primary" aria-hidden="true" />
                  {s}
                </li>
              ))}
            </ul>
            <SourceChip source={p.source} updated={p.updated} sourceLabel="स्रोत" updatedLabel="तारीख" />
            <div className="flex gap-2">
              <span className="deva inline-flex min-h-9 flex-1 items-center justify-center gap-1.5 rounded-full border border-line text-xs font-semibold text-foreground">
                <Volume2 className="h-3.5 w-3.5" aria-hidden="true" />
                {p.listen}
              </span>
              <span className="deva inline-flex min-h-9 flex-1 items-center justify-center gap-1.5 rounded-full border border-line text-xs font-semibold text-foreground">
                <LifeBuoy className="h-3.5 w-3.5" aria-hidden="true" />
                {p.officer}
              </span>
            </div>
          </div>

          <div className="flex justify-center pb-1 pt-1">
            <span className="mic-pulse flex h-14 w-14 items-center justify-center rounded-full bg-primary text-primary-ink">
              <Mic className="h-6 w-6" aria-hidden="true" />
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
