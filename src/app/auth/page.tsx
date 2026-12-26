'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Sprout, Eye, EyeOff, Loader2, ShieldCheck, CheckCircle2 } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import { useApp } from '@/components/AppProvider';
import type { Language } from '@/lib/i18n';
import { AUTH_ENABLED } from '@/lib/featureFlags';

export default function AuthPage() {
  const router = useRouter();
  const { refreshAuth, setLang } = useApp();

  useEffect(() => {
    if (!AUTH_ENABLED) {
      router.replace('/');
    }
  }, [router]);

  const [mode, setMode] = useState<'signin' | 'signup'>('signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [role, setRole] = useState<'farmer' | 'officer'>('farmer');
  const [district, setDistrict] = useState('Pune');
  const [preferredLang, setPreferredLang] = useState<Language>('en');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setSuccess(null);

    try {
      const supabase = createClient();

      if (mode === 'signin') {
        const { error: signInError } = await supabase.auth.signInWithPassword({
          email: email.trim(),
          password,
        });
        if (signInError) {
          setError(signInError.message);
          return;
        }
        await refreshAuth();
        router.push('/');
        router.refresh();
      } else {
        const { data, error: signUpError } = await supabase.auth.signUp({
          email: email.trim(),
          password,
          options: {
            emailRedirectTo: `${window.location.origin}/auth/callback`,
            data: {
              full_name: fullName.trim() || email.split('@')[0],
              role,
              preferred_language: preferredLang,
              district,
              state: 'Maharashtra',
            },
          },
        });
        if (signUpError) {
          setError(signUpError.message);
          return;
        }
        setLang(preferredLang);

        if (data.session) {
          await refreshAuth();
          router.push('/');
          router.refresh();
        } else {
          setSuccess(
            'Account created! Please check your email to confirm your address, then sign in.'
          );
          setMode('signin');
        }
      }
    } catch {
      setError('Unable to reach Supabase Auth right now. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  if (!AUTH_ENABLED) {
    return null;
  }

  return (
    <div className="mx-auto my-10 max-w-4xl px-4">
    <div className="grid overflow-hidden rounded-3xl border border-[var(--border)] bg-[var(--surface)] shadow-[var(--shadow-soft)] md:grid-cols-5">
      {/* Left panel */}
      <div className="flex flex-col justify-between bg-[#166534] p-8 text-white md:col-span-2">
        <div className="space-y-4">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-white/15">
            <Sprout className="h-6 w-6 text-[#fde68a]" />
          </div>
          <h1 className="text-2xl font-bold leading-tight">
            {mode === 'signin' ? 'Welcome back to Bijuka' : 'Create your Bijuka account'}
          </h1>
          <p className="text-sm text-emerald-100 leading-relaxed">
            Save your verified scheme answers, deterministic eligibility traces, and escalate uncertain questions to KVK / CSC officers with Supabase Auth &amp; Row-Level Security.
          </p>
        </div>

        <div className="mt-8 space-y-2.5 text-xs text-emerald-100">
          <div className="flex items-center gap-2">
            <ShieldCheck className="h-4 w-4 text-[#86efac]" />
            <span>Supabase Auth protected sessions</span>
          </div>
          <div className="flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 text-[#86efac]" />
            <span>Farmer &amp; CSC / KVK Officer roles</span>
          </div>
          <div className="flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 text-[#86efac]" />
            <span>EN · हिन्दी · मराठी preferences synced</span>
          </div>
        </div>
      </div>

      {/* Right form */}
      <div className="p-6 sm:p-8 md:col-span-3">
        <div className="mb-6 flex rounded-xl border border-[#d5e0d0] bg-[#f6f8f4] p-1">
          <button
            type="button"
            onClick={() => {
              setMode('signin');
              setError(null);
            }}
            className={`flex-1 rounded-lg py-2 text-sm font-semibold transition-colors ${
              mode === 'signin' ? 'bg-white text-[#142218] shadow-sm' : 'text-[#4b6050]'
            }`}
          >
            Sign In
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('signup');
              setError(null);
            }}
            className={`flex-1 rounded-lg py-2 text-sm font-semibold transition-colors ${
              mode === 'signup' ? 'bg-white text-[#142218] shadow-sm' : 'text-[#4b6050]'
            }`}
          >
            Create Account
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {mode === 'signup' && (
            <>
              <div>
                <label className="mb-1 block text-xs font-semibold text-[#2c3f31]">
                  Full Name
                </label>
                <input
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  required
                  placeholder="e.g., Ramesh Patil"
                  className="w-full rounded-xl border border-[#b9cbb3] px-3.5 py-2.5 text-sm text-[#142218]"
                />
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-[#2c3f31]">
                    Role
                  </label>
                  <select
                    value={role}
                    onChange={(e) => setRole(e.target.value as 'farmer' | 'officer')}
                    className="w-full rounded-xl border border-[#b9cbb3] bg-white px-3 py-2.5 text-sm text-[#142218]"
                  >
                    <option value="farmer">Farmer</option>
                    <option value="officer">CSC / KVK Officer</option>
                  </select>
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-[#2c3f31]">
                    Preferred Language
                  </label>
                  <select
                    value={preferredLang}
                    onChange={(e) => setPreferredLang(e.target.value as Language)}
                    className="w-full rounded-xl border border-[#b9cbb3] bg-white px-3 py-2.5 text-sm text-[#142218]"
                  >
                    <option value="en">English</option>
                    <option value="hi">हिन्दी (Hindi)</option>
                    <option value="mr">मराठी (Marathi)</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-[#2c3f31]">
                  District
                </label>
                <select
                  value={district}
                  onChange={(e) => setDistrict(e.target.value)}
                  className="w-full rounded-xl border border-[#b9cbb3] bg-white px-3 py-2.5 text-sm text-[#142218]"
                >
                  {['Pune', 'Nashik', 'Nagpur', 'Chhatrapati Sambhajinagar', 'Kolhapur', 'Indore', 'Ludhiana', 'Lucknow', 'Patna', 'Bengaluru Rural'].map((d) => (
                    <option key={d} value={d}>{d}</option>
                  ))}
                </select>
              </div>
            </>
          )}

          <div>
            <label className="mb-1 block text-xs font-semibold text-[#2c3f31]">
              Email Address
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              autoComplete="email"
              placeholder="farmer@example.com"
              className="w-full rounded-xl border border-[#b9cbb3] px-3.5 py-2.5 text-sm text-[#142218]"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-[#2c3f31]">
              Password
            </label>
            <div className="relative">
              <input
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                minLength={6}
                autoComplete={mode === 'signin' ? 'current-password' : 'new-password'}
                placeholder="At least 6 characters"
                className="w-full rounded-xl border border-[#b9cbb3] px-3.5 py-2.5 pr-10 text-sm text-[#142218]"
              />
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                aria-label="Toggle password visibility"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#4b6050] hover:text-[#142218]"
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>

          {error && (
            <div className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs text-rose-800">
              {error}
            </div>
          )}

          {success && (
            <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-xs text-emerald-900">
              {success}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#166534] py-3 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#14532d] disabled:opacity-60"
          >
            {loading && <Loader2 className="h-4 w-4 animate-spin" />}
            {mode === 'signin' ? 'Sign In with Supabase Auth' : 'Create Bijuka Account'}
          </button>
        </form>
      </div>
    </div>
    </div>
  );
}
