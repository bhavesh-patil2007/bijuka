'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  Sprout,
  Moon,
  Sun,
  Menu,
  X,
  UserCircle2,
  LogIn,
  ArrowRight,
} from 'lucide-react';
import { useApp } from './AppProvider';
import { LANGUAGE_LABELS, UI_COPY, type Language } from '@/lib/i18n';
import { AUTH_ENABLED } from '@/lib/featureFlags';

export function Navbar() {
  const pathname = usePathname();
  const { lang, setLang, theme, toggleTheme, user, profile } = useApp();
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const links = [
    { href: '/copilot', label: UI_COPY.nav.copilot[lang] },
    { href: '/eligibility', label: UI_COPY.nav.eligibility[lang] },
    { href: '/weather', label: UI_COPY.nav.weather[lang] },
    { href: '/cases', label: UI_COPY.nav.cases[lang] },
    { href: '/eval', label: UI_COPY.nav.eval[lang] },
  ];

  const langs: Language[] = ['en', 'hi', 'mr'];

  return (
    <header
      className={`sticky top-0 z-50 transition-all duration-300 ${
        scrolled
          ? 'border-b border-[var(--border)] bg-[var(--surface-glass)] backdrop-blur-xl shadow-sm'
          : 'border-b border-transparent bg-transparent'
      }`}
    >
      <div className="mx-auto flex max-w-[1200px] items-center justify-between gap-3 px-4 py-3">
        <Link href="/" className="flex items-center gap-2.5 shrink-0 min-h-[44px]">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[var(--primary)] text-[var(--primary-ink)] shadow-sm">
            <Sprout className="h-5 w-5" />
          </div>
          <div className="leading-tight">
            <div className="text-base font-bold tracking-tight text-[var(--fg)]">Bijuka</div>
            <div className="hidden text-[11px] text-[var(--fg-muted)] sm:block">
              {UI_COPY.brandTagline[lang]}
            </div>
          </div>
        </Link>

        <nav className="hidden items-center gap-1 lg:flex" aria-label="Main navigation">
          {links.map((item) => {
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                  active
                    ? 'bg-[var(--primary-soft)] text-[var(--primary)] font-semibold'
                    : 'text-[var(--fg-muted)] hover:bg-[var(--surface-muted)] hover:text-[var(--fg)]'
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-2">
          {/* Language switcher */}
          <div
            className="flex items-center rounded-xl border border-[var(--border)] bg-[var(--surface)] p-0.5"
            role="group"
            aria-label="Language toggle"
          >
            {langs.map((l) => (
              <button
                key={l}
                type="button"
                onClick={() => setLang(l)}
                className={`min-h-[34px] min-w-[34px] rounded-lg px-2 text-xs font-semibold transition-colors ${
                  lang === l
                    ? 'bg-[var(--primary)] text-[var(--primary-ink)]'
                    : 'text-[var(--fg-muted)] hover:bg-[var(--surface-muted)]'
                }`}
                title={LANGUAGE_LABELS[l].native}
              >
                {LANGUAGE_LABELS[l].short}
              </button>
            ))}
          </div>

          {/* Theme toggle */}
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}
            className="flex h-10 w-10 items-center justify-center rounded-xl border border-[var(--border)] bg-[var(--surface)] text-[var(--fg-muted)] hover:border-[var(--primary)] hover:text-[var(--fg)]"
          >
            {theme === 'light' ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4" />}
          </button>

          {/* Sign in / Account (hidden while AUTH_ENABLED is false) */}
          {AUTH_ENABLED && (
            <Link
              href={user ? '/account' : '/auth'}
              className="hidden sm:inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 text-sm font-medium text-[var(--fg)] hover:border-[var(--primary)]"
            >
              {user ? (
                <>
                  <UserCircle2 className="h-4 w-4 text-[var(--primary)]" />
                  <span className="max-w-[90px] truncate">
                    {profile?.full_name || UI_COPY.nav.account[lang]}
                  </span>
                </>
              ) : (
                <>
                  <LogIn className="h-4 w-4 text-[var(--primary)]" />
                  <span>{UI_COPY.nav.auth[lang]}</span>
                </>
              )}
            </Link>
          )}

          {/* Primary CTA */}
          <Link
            href="/copilot"
            className="hidden md:inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-[var(--primary)] px-4 text-sm font-semibold text-[var(--primary-ink)] shadow-sm transition-colors hover:bg-[var(--primary-hover)]"
          >
            Try Bijuka
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>

          {/* Mobile menu button */}
          <button
            type="button"
            onClick={() => setMenuOpen(true)}
            aria-label="Open menu"
            className="flex h-10 w-10 items-center justify-center rounded-xl border border-[var(--border)] bg-[var(--surface)] text-[var(--fg)] lg:hidden"
          >
            <Menu className="h-5 w-5" />
          </button>
        </div>
      </div>

      {/* Full-screen mobile sheet menu */}
      {menuOpen && (
        <div className="fixed inset-0 z-50 flex flex-col bg-[var(--bg)] p-6 lg:hidden">
          <div className="flex items-center justify-between">
            <span className="text-lg font-bold text-[var(--fg)]">Bijuka</span>
            <button
              type="button"
              onClick={() => setMenuOpen(false)}
              aria-label="Close menu"
              className="flex h-12 w-12 items-center justify-center rounded-xl border border-[var(--border)] bg-[var(--surface)]"
            >
              <X className="h-6 w-6" />
            </button>
          </div>
          <nav className="mt-8 flex flex-col gap-3">
            <Link
              href="/"
              onClick={() => setMenuOpen(false)}
              className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] px-5 py-4 text-lg font-semibold"
            >
              Home
            </Link>
            {links.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMenuOpen(false)}
                className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] px-5 py-4 text-lg font-semibold"
              >
                {item.label}
              </Link>
            ))}
            {AUTH_ENABLED && (
              <Link
                href={user ? '/account' : '/auth'}
                onClick={() => setMenuOpen(false)}
                className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] px-5 py-4 text-lg font-semibold"
              >
                {user ? UI_COPY.nav.account[lang] : UI_COPY.nav.auth[lang]}
              </Link>
            )}
            <Link
              href="/copilot"
              onClick={() => setMenuOpen(false)}
              className="mt-2 flex items-center justify-center gap-2 rounded-2xl bg-[var(--primary)] px-5 py-4 text-lg font-bold text-[var(--primary-ink)]"
            >
              Try Bijuka <ArrowRight className="h-5 w-5" />
            </Link>
          </nav>
        </div>
      )}
    </header>
  );
}
