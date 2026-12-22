'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ArrowRight, LogIn, Menu, Moon, Sun, UserCircle2, X } from 'lucide-react';
import { useApp } from './AppProvider';
import { Logo } from './shared/logo';
import { LANGUAGE_LABELS, UI_COPY, type Language } from '@/lib/i18n';
import { NAV_LINKS } from '@/lib/landing-content';

const LANGS: Language[] = ['en', 'hi', 'mr'];

export function LanguageSwitcher({ size = 'md' }: { size?: 'md' | 'lg' }) {
  const { lang, setLang } = useApp();
  const btn = size === 'lg' ? 'min-h-12 min-w-12 text-sm' : 'min-h-9 min-w-9 text-xs';
  return (
    <div className="flex items-center rounded-full border border-line bg-surface p-1" role="group" aria-label="Language">
      {LANGS.map((l) => (
        <button
          key={l}
          type="button"
          onClick={() => setLang(l)}
          aria-pressed={lang === l}
          title={LANGUAGE_LABELS[l].native}
          className={`${btn} rounded-full px-2.5 font-semibold transition-colors ${
            lang === l ? 'bg-primary text-primary-ink' : 'text-muted hover:text-foreground'
          }`}
        >
          <span aria-hidden="true">{LANGUAGE_LABELS[l].short}</span>
          <span className="sr-only">{LANGUAGE_LABELS[l].native}</span>
        </button>
      ))}
    </div>
  );
}

export function Navbar() {
  const pathname = usePathname();
  const { lang, theme, toggleTheme, user, profile } = useApp();
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const reduce = useReducedMotion();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setMenuOpen(false);
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKey);
    };
  }, [menuOpen]);

  const accountHref = user ? '/account' : '/auth';
  const accountLabel = user ? profile?.full_name || UI_COPY.nav.account[lang] : UI_COPY.nav.auth[lang];

  return (
    <header className="sticky top-0 z-50 px-3 pt-3">
      <div
        className={`mx-auto flex max-w-[1200px] items-center justify-between gap-3 rounded-full border px-3 py-1.5 transition-all duration-500 sm:px-4 ${
          scrolled
            ? 'border-line bg-[var(--surface-glass)] shadow-[var(--shadow-soft)] backdrop-blur-xl'
            : 'border-transparent bg-transparent'
        }`}
      >
        <Logo tagline={UI_COPY.brandTagline[lang]} />

        <nav className="hidden items-center gap-0.5 lg:flex" aria-label="Main">
          {NAV_LINKS.map((item) => {
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? 'page' : undefined}
                className={`inline-flex min-h-10 items-center rounded-full px-3.5 text-sm font-medium transition-colors ${
                  active ? 'bg-primary-soft text-primary' : 'text-muted hover:text-foreground'
                }`}
              >
                {UI_COPY.nav[item.key][lang]}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-1.5 sm:gap-2">
          <div className="hidden sm:block">
            <LanguageSwitcher />
          </div>
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}
            className="flex h-11 w-11 items-center justify-center rounded-full border border-line bg-surface text-muted transition-colors hover:text-foreground"
          >
            {theme === 'light' ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4" />}
          </button>
          <Link
            href={accountHref}
            className="hidden min-h-11 items-center gap-1.5 rounded-full px-3 text-sm font-medium text-foreground transition-colors hover:text-primary md:inline-flex"
          >
            {user ? <UserCircle2 className="h-4 w-4 text-primary" /> : <LogIn className="h-4 w-4 text-primary" />}
            <span className="max-w-24 truncate">{accountLabel}</span>
          </Link>
          <Link
            href="/copilot"
            className="hidden min-h-11 items-center gap-1.5 rounded-full bg-primary px-5 text-sm font-semibold text-primary-ink shadow-[var(--shadow-soft)] transition-colors hover:bg-primary-hover md:inline-flex"
          >
            Try Bijuka
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
          <button
            type="button"
            onClick={() => setMenuOpen(true)}
            aria-label="Open menu"
            aria-expanded={menuOpen}
            aria-controls="mobile-menu"
            className="flex h-11 w-11 items-center justify-center rounded-full border border-line bg-surface text-foreground lg:hidden"
          >
            <Menu className="h-5 w-5" />
          </button>
        </div>
      </div>

      <AnimatePresence>
        {menuOpen && (
          <motion.div
            id="mobile-menu"
            role="dialog"
            aria-modal="true"
            aria-label="Menu"
            initial={reduce ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3, ease: 'easeOut' }}
            className="fixed inset-0 z-[60] flex flex-col gap-6 overflow-y-auto bg-background p-5 lg:hidden"
          >
            <div className="flex items-center justify-between">
              <Logo />
              <button
                type="button"
                onClick={() => setMenuOpen(false)}
                aria-label="Close menu"
                autoFocus
                className="flex h-12 w-12 items-center justify-center rounded-full border border-line bg-surface"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <nav className="flex flex-col" aria-label="Mobile">
              {[{ href: '/', label: 'Home' }, ...NAV_LINKS.map((l) => ({ href: l.href, label: UI_COPY.nav[l.key][lang] }))].map(
                (item, i) => (
                  <motion.div
                    key={item.href}
                    initial={reduce ? false : { opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.05 * i, duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
                  >
                    <Link
                      href={item.href}
                      onClick={() => setMenuOpen(false)}
                      className="flex min-h-14 items-center justify-between border-b border-line py-3 font-display text-2xl text-foreground"
                    >
                      {item.label}
                      <ArrowRight className="h-5 w-5 text-muted" aria-hidden="true" />
                    </Link>
                  </motion.div>
                ),
              )}
            </nav>
            <div className="flex flex-col gap-3">
              <LanguageSwitcher size="lg" />
              <Link
                href={accountHref}
                onClick={() => setMenuOpen(false)}
                className="flex min-h-14 items-center justify-center rounded-full border border-line bg-surface text-base font-semibold"
              >
                {accountLabel}
              </Link>
              <Link
                href="/copilot"
                onClick={() => setMenuOpen(false)}
                className="flex min-h-14 items-center justify-center gap-2 rounded-full bg-primary text-base font-semibold text-primary-ink"
              >
                Try Bijuka <ArrowRight className="h-5 w-5" aria-hidden="true" />
              </Link>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
