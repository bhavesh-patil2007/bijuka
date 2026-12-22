import Link from 'next/link';
import { Sprout } from 'lucide-react';

export function Logo({ tagline }: { tagline?: string }) {
  return (
    <Link href="/" className="flex min-h-12 shrink-0 items-center gap-2.5" aria-label="Bijuka home">
      <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary text-primary-ink shadow-[var(--shadow-soft)] ring-1 ring-gold/40">
        <Sprout className="h-5 w-5" aria-hidden="true" />
      </span>
      <span className="flex flex-col leading-tight">
        <span className="font-display text-lg font-semibold text-foreground">Bijuka</span>
        {tagline ? <span className="hidden text-[11px] text-muted xl:block">{tagline}</span> : null}
      </span>
    </Link>
  );
}
