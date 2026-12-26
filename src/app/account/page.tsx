'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  LogOut,
  UserCircle2,
  ShieldCheck,
  BriefcaseMedical,
  Loader2,
  Save,
  History,
  ClipboardCheck,
  CheckCircle2,
} from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import { useApp } from '@/components/AppProvider';
import type { Language } from '@/lib/i18n';
import { AUTH_ENABLED } from '@/lib/featureFlags';

interface QueryLogRow {
  id: string;
  language: string;
  question: string;
  intent: string;
  verdict: string;
  stale_warning: boolean;
  confidence: number;
  created_at: string;
}

interface EligibilityRow {
  id: string;
  scheme_name: string;
  rule_version: string;
  verdict: string;
  created_at: string;
}

const DISTRICTS = [
  'Pune',
  'Nashik',
  'Nagpur',
  'Chhatrapati Sambhajinagar',
  'Kolhapur',
  'Indore',
  'Ludhiana',
  'Lucknow',
  'Patna',
  'Bengaluru Rural',
];

export default function AccountPage() {
  const router = useRouter();
  const { user, profile, authLoading, refreshAuth, setLang } = useApp();

  useEffect(() => {
    if (!AUTH_ENABLED) {
      router.replace('/');
    }
  }, [router]);

  const [fullName, setFullName] = useState('');
  const [district, setDistrict] = useState('Pune');
  const [preferredLang, setPreferredLang] = useState<Language>('en');
  const [saving, setSaving] = useState(false);
  const [saveMsg, setSaveMsg] = useState<string | null>(null);

  const [queries, setQueries] = useState<QueryLogRow[]>([]);
  const [checks, setChecks] = useState<EligibilityRow[]>([]);
  const [loadingHistory, setLoadingHistory] = useState(false);

  useEffect(() => {
    if (profile) {
      setFullName(profile.full_name || '');
      setDistrict(profile.district || 'Pune');
      setPreferredLang(profile.preferred_language || 'en');
    }
  }, [profile]);

  useEffect(() => {
    if (!user) return;
    setLoadingHistory(true);
    fetch('/api/history')
      .then((r) => (r.ok ? r.json() : { queries: [], eligibilityChecks: [] }))
      .then((d) => {
        setQueries(d.queries || []);
        setChecks(d.eligibilityChecks || []);
      })
      .finally(() => setLoadingHistory(false));
  }, [user]);

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSaveMsg(null);
    try {
      const res = await fetch('/api/profile', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          full_name: fullName.trim(),
          district,
          preferred_language: preferredLang,
        }),
      });
      if (res.ok) {
        setLang(preferredLang);
        await refreshAuth();
        setSaveMsg('Profile saved to Supabase.');
      } else {
        setSaveMsg('Failed to update profile.');
      }
    } finally {
      setSaving(false);
    }
  };

  const handleSignOut = async () => {
    const supabase = createClient();
    await supabase.auth.signOut();
    await refreshAuth();
    router.push('/');
    router.refresh();
  };

  if (!AUTH_ENABLED) {
    return null;
  }

  if (authLoading) {
    return (
      <div className="flex items-center justify-center py-20 text-[#4b6050]">
        <Loader2 className="mr-2 h-5 w-5 animate-spin" /> Loading account...
      </div>
    );
  }

  if (!user) {
    return (
      <div className="mx-auto max-w-md rounded-3xl border border-[#d5e0d0] bg-white p-8 text-center shadow-sm space-y-4">
        <UserCircle2 className="mx-auto h-12 w-12 text-[#166534]" />
        <h1 className="text-xl font-bold text-[#142218]">You are not signed in</h1>
        <Link
          href="/auth"
          className="inline-flex rounded-xl bg-[#166534] px-5 py-2.5 text-sm font-semibold text-white"
        >
          Go to Sign In
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div className="rounded-3xl border border-[#d5e0d0] bg-white p-6 shadow-sm sm:p-8 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#e5ede1] pb-5">
          <div className="flex items-center gap-3.5">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#e6f2e2] text-[#166534]">
              <UserCircle2 className="h-7 w-7" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-[#142218]">
                {profile?.full_name || user.email}
              </h1>
              <p className="text-xs text-[#4b6050]">
                {user.email} · Role:{' '}
                <strong className="uppercase text-[#166534]">{profile?.role || 'farmer'}</strong>
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleSignOut}
            className="inline-flex items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-2 text-xs font-semibold text-rose-800 hover:bg-rose-100"
          >
            <LogOut className="h-4 w-4" /> Sign Out
          </button>
        </div>

        <form onSubmit={handleSaveProfile} className="grid gap-4 sm:grid-cols-3">
          <div>
            <label className="mb-1 block text-xs font-semibold text-[#2c3f31]">Full Name</label>
            <input
              type="text"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              required
              className="w-full rounded-xl border border-[#b9cbb3] px-3 py-2 text-sm text-[#142218]"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-[#2c3f31]">District</label>
            <select
              value={district}
              onChange={(e) => setDistrict(e.target.value)}
              className="w-full rounded-xl border border-[#b9cbb3] bg-white px-3 py-2 text-sm text-[#142218]"
            >
              {DISTRICTS.map((d) => (
                <option key={d} value={d}>{d}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-[#2c3f31]">Language</label>
            <select
              value={preferredLang}
              onChange={(e) => setPreferredLang(e.target.value as Language)}
              className="w-full rounded-xl border border-[#b9cbb3] bg-white px-3 py-2 text-sm text-[#142218]"
            >
              <option value="en">English</option>
              <option value="hi">हिन्दी (Hindi)</option>
              <option value="mr">मराठी (Marathi)</option>
            </select>
          </div>

          <div className="sm:col-span-3 flex flex-wrap items-center gap-3">
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#166534] px-4 py-2 text-sm font-semibold text-white hover:bg-[#14532d] disabled:opacity-60"
            >
              {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
              Save Profile
            </button>
            <Link
              href="/cases"
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#c8d6c2] bg-white px-4 py-2 text-sm font-semibold text-[#142218]"
            >
              <BriefcaseMedical className="h-4 w-4 text-[#166534]" /> Case Packets
            </Link>
            <Link
              href="/eval"
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#c8d6c2] bg-white px-4 py-2 text-sm font-semibold text-[#142218]"
            >
              <ShieldCheck className="h-4 w-4 text-[#166534]" /> Trust Lab
            </Link>
            {saveMsg && (
              <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-800">
                <CheckCircle2 className="h-3.5 w-3.5" /> {saveMsg}
              </span>
            )}
          </div>
        </form>
      </div>

      {/* History panels */}
      <div className="grid gap-6 md:grid-cols-2">
        <section className="rounded-3xl border border-[#d5e0d0] bg-white p-6 shadow-sm space-y-3">
          <h2 className="flex items-center gap-2 text-base font-bold text-[#142218]">
            <History className="h-4 w-4 text-[#166534]" /> Recent Verified Queries
          </h2>
          {loadingHistory ? (
            <p className="text-xs text-[#4b6050]">Loading...</p>
          ) : queries.length === 0 ? (
            <p className="text-xs text-[#4b6050]">No saved queries yet. Ask a question on the Copilot.</p>
          ) : (
            <ul className="space-y-2.5">
              {queries.map((q) => (
                <li key={q.id} className="rounded-xl border border-[#e5ede1] bg-[#f9fbf8] p-3 text-xs">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-semibold text-[#142218] truncate">{q.question}</span>
                    <span className="shrink-0 rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-bold text-emerald-800">
                      {q.verdict}
                    </span>
                  </div>
                  <div className="mt-1 text-[11px] text-[#4b6050]">
                    {q.intent.toUpperCase()} · {q.language.toUpperCase()} ·{' '}
                    {new Date(q.created_at).toLocaleDateString()}
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="rounded-3xl border border-[#d5e0d0] bg-white p-6 shadow-sm space-y-3">
          <h2 className="flex items-center gap-2 text-base font-bold text-[#142218]">
            <ClipboardCheck className="h-4 w-4 text-[#166534]" /> Eligibility Checks
          </h2>
          {loadingHistory ? (
            <p className="text-xs text-[#4b6050]">Loading...</p>
          ) : checks.length === 0 ? (
            <p className="text-xs text-[#4b6050]">No eligibility checks saved yet.</p>
          ) : (
            <ul className="space-y-2.5">
              {checks.map((c) => (
                <li key={c.id} className="rounded-xl border border-[#e5ede1] bg-[#f9fbf8] p-3 text-xs">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-semibold text-[#142218]">
                      {c.scheme_name} <span className="text-[#4b6050]">v{c.rule_version}</span>
                    </span>
                    <span className="shrink-0 rounded-full bg-sky-100 px-2 py-0.5 text-[10px] font-bold text-sky-900">
                      {c.verdict}
                    </span>
                  </div>
                  <div className="mt-1 text-[11px] text-[#4b6050]">
                    {new Date(c.created_at).toLocaleDateString()}
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}
