'use client';

import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { LogOut, UserCircle2, ShieldCheck, BriefcaseMedical, Loader2 } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import { useApp } from '@/components/AppProvider';

export default function AccountPage() {
  const router = useRouter();
  const { user, profile, authLoading, refreshAuth } = useApp();

  const handleSignOut = async () => {
    const supabase = createClient();
    await supabase.auth.signOut();
    await refreshAuth();
    router.push('/');
    router.refresh();
  };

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
    <div className="mx-auto max-w-2xl space-y-6">
      <div className="rounded-3xl border border-[#d5e0d0] bg-white p-6 shadow-sm sm:p-8 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#e5ede1] pb-5">
          <div className="flex items-center gap-3.5">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#e6f2e2] text-[#166534]">
              <UserCircle2 className="h-7 w-7" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-[#142218]">
                {profile?.full_name || user.email}
              </h1>
              <p className="text-xs text-[#4b6050]">{user.email}</p>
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

        <div className="grid gap-4 sm:grid-cols-3">
          <div className="rounded-2xl bg-[#f6f8f4] p-4">
            <div className="text-xs text-[#4b6050]">Role</div>
            <div className="mt-1 font-bold uppercase text-[#142218]">
              {profile?.role || 'farmer'}
            </div>
          </div>
          <div className="rounded-2xl bg-[#f6f8f4] p-4">
            <div className="text-xs text-[#4b6050]">District</div>
            <div className="mt-1 font-bold text-[#142218]">
              {profile?.district || 'Pune'}
            </div>
          </div>
          <div className="rounded-2xl bg-[#f6f8f4] p-4">
            <div className="text-xs text-[#4b6050]">Language</div>
            <div className="mt-1 font-bold uppercase text-[#142218]">
              {profile?.preferred_language || 'en'}
            </div>
          </div>
        </div>

        <div className="flex flex-wrap gap-3 pt-2">
          <Link
            href="/cases"
            className="inline-flex items-center gap-2 rounded-xl bg-[#166534] px-4 py-2.5 text-sm font-semibold text-white"
          >
            <BriefcaseMedical className="h-4 w-4" /> View My Case Packets
          </Link>
          <Link
            href="/eval"
            className="inline-flex items-center gap-2 rounded-xl border border-[#c8d6c2] bg-white px-4 py-2.5 text-sm font-semibold text-[#142218]"
          >
            <ShieldCheck className="h-4 w-4 text-[#166534]" /> Trust Lab
          </Link>
        </div>
      </div>
    </div>
  );
}
