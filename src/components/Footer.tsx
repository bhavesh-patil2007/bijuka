'use client';

import Link from 'next/link';
import { ShieldAlert } from 'lucide-react';
import { useApp } from './AppProvider';
import { LanguageSwitcher } from './Navbar';
import { Logo } from './shared/logo';
import { UI_COPY } from '@/lib/i18n';
import { FOOTER, NAV_LINKS } from '@/lib/landing-content';

export function Footer() {
  const { lang } = useApp();

  return (
    <footer className="border-t border-line bg-surface-muted text-sm text-muted">
      <div className="mx-auto flex max-w-[1200px] flex-col gap-10 px-4 py-14 sm:px-6">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-12">
          <div className="flex flex-col gap-4 md:col-span-5">
            <Logo />
            <p className="max-w-sm leading-relaxed">{UI_COPY.brandTagline[lang]}</p>
            <LanguageSwitcher />
          </div>
          <nav className="flex flex-col gap-3 md:col-span-3" aria-label="Footer">
            <span className="text-xs font-semibold uppercase tracking-[0.16em] text-foreground">{FOOTER.product}</span>
            {NAV_LINKS.map((l) => (
              <Link key={l.href} href={l.href} className="w-fit py-1 transition-colors hover:text-primary">
                {UI_COPY.nav[l.key][lang]}
              </Link>
            ))}
          </nav>
          <div className="flex flex-col gap-3 md:col-span-4">
            <span className="text-xs font-semibold uppercase tracking-[0.16em] text-foreground">Official portals</span>
            {FOOTER.officialPortals.map((p) => (
              <a
                key={p.href}
                href={p.href}
                target="_blank"
                rel="noopener noreferrer"
                className="w-fit py-1 transition-colors hover:text-primary"
              >
                {p.label}
              </a>
            ))}
          </div>
        </div>

        <div className="flex items-start gap-3 rounded-3xl border border-warn/30 bg-warn-soft p-4 text-foreground">
          <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-warn" aria-hidden="true" />
          <p className="leading-relaxed">{FOOTER.disclaimer}</p>
        </div>

        <p className="border-t border-line pt-6 text-xs">{FOOTER.credit}</p>
      </div>
    </footer>
  );
}
