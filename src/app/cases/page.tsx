'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { BriefcaseMedical, Loader2, LogIn, Plus, CheckCircle2, Clock } from 'lucide-react';
import { useApp } from '@/components/AppProvider';
import { UI_COPY } from '@/lib/i18n';
import { AUTH_ENABLED } from '@/lib/featureFlags';
import { readLocalCases, saveLocalCase } from '@/lib/localCases';

interface CasePacketRow {
  id: string;
  ticket_code: string;
  farmer_name: string;
  language: string;
  district: string;
  scheme_id: string | null;
  question: string;
  reason: string;
  missing_facts: string[];
  status: 'open' | 'in_review' | 'resolved';
  officer_notes: string;
  created_at: string;
}

export default function CasesPage() {
  const { lang, user, profile, authLoading } = useApp();
  const [cases, setCases] = useState<CasePacketRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showNew, setShowNew] = useState(false);
  const [newQuestion, setNewQuestion] = useState('');
  const [newReason, setNewReason] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  const fetchCases = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/cases', { cache: 'no-store' });
      const data = await res.json();
      if (!res.ok) {
        if (!AUTH_ENABLED) {
          setCases(readLocalCases());
        } else {
          setError(data.error || 'Could not load case packets.');
        }
      } else {
        const remote: CasePacketRow[] = data.cases || [];
        if (!AUTH_ENABLED) {
          const local = readLocalCases();
          const seen = new Set(remote.map((r) => r.ticket_code));
          setCases([...remote, ...local.filter((l) => !seen.has(l.ticket_code))]);
        } else {
          setCases(remote);
        }
      }
    } catch {
      if (!AUTH_ENABLED) {
        setCases(readLocalCases());
      } else {
        setError('Network error loading case packets.');
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!AUTH_ENABLED || (!authLoading && user)) {
      fetchCases();
    } else if (!authLoading) {
      setLoading(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [authLoading, user]);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newQuestion.trim()) return;
    setSubmitting(true);
    setStatusMessage(null);
    try {
      const res = await fetch('/api/cases', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          farmerName: profile?.full_name || user?.email?.split('@')[0] || 'Farmer',
          language: lang,
          district: profile?.district || 'Pune',
          question: newQuestion.trim(),
          reason: newReason.trim() || 'Manual escalation for officer guidance.',
        }),
      });
      const data = await res.json();
      if (res.ok) {
        const pkt = data.casePacket;
        if (pkt?.ticket_code) {
          saveLocalCase({
            id: pkt.id || pkt.ticket_code,
            ticket_code: pkt.ticket_code,
            farmer_name: pkt.farmer_name || 'Guest Farmer',
            language: pkt.language || lang,
            district: pkt.district || 'Pune',
            scheme_id: pkt.scheme_id ?? null,
            question: pkt.question || newQuestion.trim(),
            reason: pkt.reason || newReason.trim() || 'Manual escalation for officer guidance.',
            missing_facts: pkt.missing_facts || [],
            status: pkt.status || 'open',
            officer_notes: pkt.officer_notes || '',
            created_at: pkt.created_at || new Date().toISOString(),
          });
        }
        setStatusMessage(`Created Case Packet ${data.casePacket?.ticket_code}`);
        setNewQuestion('');
        setNewReason('');
        setShowNew(false);
        fetchCases();
      } else {
        setError(data.error || 'Failed to create Case Packet.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleStatusUpdate = async (id: string, nextStatus: 'open' | 'in_review' | 'resolved') => {
    const res = await fetch('/api/cases', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id, status: nextStatus }),
    });
    if (res.ok) {
      fetchCases();
    }
  };

  if (AUTH_ENABLED && authLoading) {
    return (
      <div className="flex items-center justify-center py-20 text-[#4b6050]">
        <Loader2 className="mr-2 h-5 w-5 animate-spin" /> Loading...
      </div>
    );
  }

  if (AUTH_ENABLED && !user) {
    return (
      <div className="mx-auto max-w-lg rounded-3xl border border-[#d5e0d0] bg-white p-8 text-center shadow-sm space-y-4">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#e6f2e2] text-[#166534]">
          <BriefcaseMedical className="h-6 w-6" />
        </div>
        <h1 className="text-2xl font-bold text-[#142218]">Sign in to view Case Packets</h1>
        <p className="text-sm text-[#4b6050]">
          Case Packets contain farmer questions, answers given, and missing facts handed to KVK / CSC officers. Row-Level Security (RLS) protects every record in Supabase.
        </p>
        <Link
          href="/auth"
          className="inline-flex items-center gap-2 rounded-2xl bg-[#166534] px-6 py-3 text-sm font-semibold text-white hover:bg-[#14532d]"
        >
          <LogIn className="h-4 w-4" /> Sign In / Create Account
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-[1200px] px-4 py-8 sm:py-10 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#142218] sm:text-3xl">
            {UI_COPY.nav.cases[lang]}
          </h1>
          <p className="text-sm text-[var(--fg-muted)]">
            {AUTH_ENABLED ? (
              <>
                Role: <strong className="uppercase">{profile?.role || 'farmer'}</strong> ·{' '}
                {profile?.role === 'officer'
                  ? 'Viewing all escalated Case Packets.'
                  : 'Viewing your escalated Case Packets.'}
              </>
            ) : (
              'Open demo mode — Case Packets submitted here are queued in Supabase and shown for this device.'
            )}
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowNew((s) => !s)}
          className="inline-flex items-center gap-1.5 rounded-xl bg-[#166534] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#14532d]"
        >
          <Plus className="h-4 w-4" /> New Case Packet
        </button>
      </div>

      {statusMessage && (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-sm text-emerald-900">
          {statusMessage}
        </div>
      )}

      {showNew && (
        <form
          onSubmit={handleCreate}
          className="rounded-2xl border border-[#d5e0d0] bg-white p-5 shadow-sm space-y-3"
        >
          <h2 className="font-semibold text-[#142218]">Escalate a Case to KVK / CSC Officer</h2>
          <textarea
            value={newQuestion}
            onChange={(e) => setNewQuestion(e.target.value)}
            required
            rows={3}
            placeholder="Describe your scheme or crop question..."
            className="w-full rounded-xl border border-[#b9cbb3] px-3.5 py-2.5 text-sm"
          />
          <input
            type="text"
            value={newReason}
            onChange={(e) => setNewReason(e.target.value)}
            placeholder="Reason / missing document (optional)"
            className="w-full rounded-xl border border-[#b9cbb3] px-3.5 py-2.5 text-sm"
          />
          <button
            type="submit"
            disabled={submitting}
            className="inline-flex items-center gap-2 rounded-xl bg-[#166534] px-5 py-2.5 text-sm font-semibold text-white"
          >
            {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
            Submit Case Packet
          </button>
        </form>
      )}

      {error && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-sm text-rose-800">
          {error}
        </div>
      )}

      {loading ? (
        <div className="flex items-center justify-center py-12 text-[#4b6050]">
          <Loader2 className="mr-2 h-5 w-5 animate-spin" /> Loading Case Packets...
        </div>
      ) : cases.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[#c8d6c2] bg-white p-10 text-center text-sm text-[#4b6050]">
          No Case Packets yet. Ask an unsupported question on the{' '}
          <Link href="/copilot" className="font-semibold text-[#166534] underline">
            Copilot
          </Link>{' '}
          or click &ldquo;New Case Packet&rdquo; to escalate.
        </div>
      ) : (
        <div className="space-y-3">
          {cases.map((c) => (
            <div
              key={c.id}
              className="rounded-2xl border border-[#d5e0d0] bg-white p-5 shadow-sm space-y-2.5"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="rounded-md bg-[#eef3ea] px-2 py-0.5 font-mono text-xs font-bold text-[#14532d]">
                    {c.ticket_code}
                  </span>
                  <span className="text-xs text-[#4b6050]">
                    {c.farmer_name} · {c.district} · {c.language.toUpperCase()}
                  </span>
                </div>
                <span
                  className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize ${
                    c.status === 'resolved'
                      ? 'bg-emerald-100 text-emerald-800'
                      : c.status === 'in_review'
                      ? 'bg-amber-100 text-amber-900'
                      : 'bg-sky-100 text-sky-900'
                  }`}
                >
                  {c.status === 'resolved' ? (
                    <CheckCircle2 className="h-3 w-3" />
                  ) : (
                    <Clock className="h-3 w-3" />
                  )}
                  {c.status.replace('_', ' ')}
                </span>
              </div>

              <p className="text-sm font-semibold text-[#142218]">{c.question}</p>
              <p className="text-xs text-[#4b6050]">{c.reason}</p>

              {Array.isArray(c.missing_facts) && c.missing_facts.length > 0 && (
                <div className="rounded-xl bg-[#f9fbf8] border border-[#e0e8dc] p-2.5 text-xs text-[#2c3f31]">
                  <strong>Missing facts:</strong> {c.missing_facts.join('; ')}
                </div>
              )}

              {profile?.role === 'officer' && (
                <div className="flex flex-wrap gap-2 pt-2 border-t border-[#e5ede1]">
                  {(['open', 'in_review', 'resolved'] as const).map((st) => (
                    <button
                      key={st}
                      type="button"
                      onClick={() => handleStatusUpdate(c.id, st)}
                      className={`rounded-lg px-3 py-1 text-xs font-semibold border ${
                        c.status === st
                          ? 'bg-[#166534] text-white border-[#166534]'
                          : 'bg-white text-[#2c3f31] border-[#c8d6c2] hover:bg-[#eef3ea]'
                      }`}
                    >
                      Mark {st.replace('_', ' ')}
                    </button>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
