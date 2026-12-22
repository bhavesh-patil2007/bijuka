import { SOURCES } from '@/lib/landing-content';
import { Reveal } from '../shared/reveal';

export function SourceStrip() {
  return (
    <section aria-label="Official sources" className="border-y border-line bg-surface/60">
      <Reveal className="mx-auto flex max-w-[1200px] flex-col items-center gap-5 px-4 py-8 sm:px-6 md:flex-row md:justify-between">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-muted">{SOURCES.caption}</p>
        <ul className="flex flex-wrap items-center justify-center gap-x-10 gap-y-3">
          {SOURCES.marks.map((m) => (
            <li key={m} className="font-display text-xl font-semibold text-foreground/70 sm:text-2xl">
              {m}
            </li>
          ))}
        </ul>
      </Reveal>
    </section>
  );
}
