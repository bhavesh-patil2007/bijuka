'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  Sprout,
  MessageSquareCheck,
  ClipboardCheck,
  CloudSun,
  BriefcaseMedical,
  ShieldCheck,
  UserCircle2,
  LogIn,
} from 'lucide-react';
import { useApp } from './AppProvider';
import { LANGUAGE_LABELS, UI_COPY, type Language } from '@/lib/i18n';

export function Navbar() {
  const pathname = usePathname();
  const { lang, setLang, user, profile } = useApp();

  const links = [
    { href: '/', label: UI_COPY.nav.copilot[lang], icon: MessageSquareCheck },
    { href: '/eligibility', label: UI_COPY.nav.eligibility[lang], icon: ClipboardCheck },
    { href: '/weather', label: UI_COPY.nav.weather[lang], icon: CloudSun },
    { href: '/cases', label: UI_COPY.nav.cases[lang], icon: BriefcaseMedical },
    { href: '/eval', label: UI_COPY.nav.eval[lang], icon: ShieldCheck },
  ];

  const langs: Language[] = ['en', 'hi', 'mr'];

  return (
    <header className="sticky top-0 z-40 border-b border-[#d5e0d0] bg-[#f6f8f4]/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3">
        <Link href="/" className="flex items-center gap-2.5 shrink-0">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#166534] text-white shadow-sm">
            <Sprout className="h-5 w-5" />
          </div>
          <div className="leading-tight">
            <div className="text-base font-bold tracking-tight text-[#142218]">Bijuka</div>
            <div className="hidden text-[11px] text-[#4b6050] sm:block">
              {UI_COPY.brandTagline[lang]}
            </div>
          </div>
        </Link>

        <nav className="hidden items-center gap-1 md:flex" aria-label="Main navigation">
          {links.map((item) => {
            const active = pathname === item.href;
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                  active
                    ? 'bg-[#166534] text-white shadow-sm'
                    : 'text-[#2c3f31] hover:bg-[#e5ede1]'
                }`}
              >
                <Icon className="h-4 w-4" />
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-2">
          <div
            className="flex items-center rounded-lg border border-[#c8d6c2] bg-white p-0.5"
            role="group"
            aria-label="Language toggle"
          >
            {langs.map((l) => (
              <button
                key={l}
                type="button"
                onClick={() => setLang(l)}
                className={`rounded-md px-2 py-1 text-xs font-semibold transition-colors ${
                  lang === l
                    ? 'bg-[#166534] text-white'
                    : 'text-[#39503f] hover:bg-[#eef3ea]'
                }`}
                title={LANGUAGE_LABELS[l].native}
              >
                {LANGUAGE_LABELS[l].short}
              </button>
            ))}
          </div>

          <Link
            href={user ? '/account' : '/auth'}
            className="flex items-center gap-1.5 rounded-lg border border-[#c8d6c2] bg-white px-3 py-1.5 text-sm font-medium text-[#142218] transition-colors hover:border-[#166534] hover:bg-[#eef3ea]"
          >
            {user ? (
              <>
                <UserCircle2 className="h-4 w-4 text-[#166534]" />
                <span className="hidden max-w-[100px] truncate sm:inline">
                  {profile?.full_name || UI_COPY.nav.account[lang]}
                </span>
              </>
            ) : (
              <>
                <LogIn className="h-4 w-4 text-[#166534]" />
                <span className="hidden sm:inline">{UI_COPY.nav.auth[lang]}</span>
              </>
            )}
          </Link>
        </div>
      </div>

      {/* Mobile bottom-style scrollable nav */}
      <nav
        className="flex items-center gap-1 overflow-x-auto border-t border-[#e1e9dc] px-3 py-1.5 md:hidden"
        aria-label="Mobile navigation"
      >
        {links.map((item) => {
          const active = pathname === item.href;
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex shrink-0 items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium ${
                active ? 'bg-[#166534] text-white' : 'bg-white text-[#2c3f31] border border-[#dce6d7]'
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              {item.label}
            </Link>
          );
        })}
      </nav>
    </header>
  );
}
