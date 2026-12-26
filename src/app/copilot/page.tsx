'use client';

import { Suspense, useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import {
  Mic,
  MicOff,
  Send,
  Volume2,
  Square,
  ShieldCheck,
  AlertTriangle,
  ExternalLink,
  ClipboardCheck,
  FileText,
  ArrowRight,
  CheckCircle2,
  XCircle,
  Loader2,
  LifeBuoy,
  Sparkles,
} from 'lucide-react';
import { useApp } from '@/components/AppProvider';
import { LANGUAGE_LABELS, QUICK_PROMPTS, UI_COPY } from '@/lib/i18n';
import type { PipelineResponse } from '@/lib/kb';
import { saveLocalCase } from '@/lib/localCases';

interface SpeechRecognitionLike {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  start: () => void;
  stop: () => void;
  onresult: ((e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
  onerror: (() => void) | null;
  onend: (() => void) | null;
}

function CopilotContent() {
  const { lang, user, profile } = useApp();
  const searchParams = useSearchParams();
  const [question, setQuestion] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<PipelineResponse | null>(null);
  const [lastQuestion, setLastQuestion] = useState('');
  const [listening, setListening] = useState(false);
  const [speaking, setSpeaking] = useState(false);
  const [escalateStatus, setEscalateStatus] = useState<{
    state: 'idle' | 'saving' | 'saved' | 'error';
    ticket?: string;
    message?: string;
  }>({ state: 'idle' });
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);
  const didPrefill = useRef(false);

  const askQuestion = async (queryText?: string) => {
    const q = (queryText ?? question).trim();
    if (!q) return;

    setLoading(true);
    setError(null);
    setEscalateStatus({ state: 'idle' });
    setLastQuestion(q);

    try {
      const res = await fetch('/api/ask', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          question: q,
          language: lang,
          districtId: (profile?.district || 'pune').toLowerCase(),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Unable to verify answer right now.');
      } else {
        setResult(data);
      }
    } catch {
      setError('Network error while checking verified sources. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const q = searchParams.get('q');
    if (q && !didPrefill.current) {
      didPrefill.current = true;
      setQuestion(q);
      askQuestion(q);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams]);

  const toggleVoiceInput = () => {
    if (listening) {
      recognitionRef.current?.stop();
      setListening(false);
      return;
    }

    const win = window as unknown as {
      SpeechRecognition?: new () => SpeechRecognitionLike;
      webkitSpeechRecognition?: new () => SpeechRecognitionLike;
    };
    const SR = win.SpeechRecognition || win.webkitSpeechRecognition;

    if (!SR) {
      setError(
        lang === 'mr'
          ? 'तुमच्या ब्राउझरमध्ये व्हॉइस इनपुट उपलब्ध नाही. कृपया टाइप करा.'
          : lang === 'hi'
          ? 'आपके ब्राउज़र में वॉइस इनपुट उपलब्ध नहीं है। कृपया लिखकर पूछें।'
          : 'Voice input is not supported in this browser. Please type your question.'
      );
      return;
    }

    const rec = new SR();
    rec.lang = LANGUAGE_LABELS[lang].speechCode;
    rec.interimResults = false;
    rec.maxAlternatives = 1;
    rec.onresult = (event) => {
      const transcript = event.results?.[0]?.[0]?.transcript || '';
      if (transcript) {
        setQuestion(transcript);
        askQuestion(transcript);
      }
    };
    rec.onerror = () => {
      setListening(false);
      setError('Voice recognition had low confidence or was interrupted. Please try typing.');
    };
    rec.onend = () => setListening(false);

    recognitionRef.current = rec;
    setError(null);
    setListening(true);
    rec.start();
  };

  const toggleReadAloud = () => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window) || !result) return;
    if (speaking) {
      window.speechSynthesis.cancel();
      setSpeaking(false);
      return;
    }
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(`${result.title}. ${result.answer}`);
    utter.lang = LANGUAGE_LABELS[lang].speechCode;
    utter.onend = () => setSpeaking(false);
    utter.onerror = () => setSpeaking(false);
    setSpeaking(true);
    window.speechSynthesis.speak(utter);
  };

  const handleEscalate = async () => {
    if (!result) return;
    setEscalateStatus({ state: 'saving' });

    try {
      const res = await fetch('/api/cases', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          farmerName: profile?.full_name || user?.email?.split('@')[0] || 'Guest Farmer',
          language: lang,
          district: profile?.district || 'Pune',
          schemeId: result.schemeId || null,
          question: lastQuestion,
          reason: result.escalationReason || 'Farmer requested human officer verification.',
          answersGiven: { intent: result.intent, verdict: result.verdict, confidence: result.confidence },
          missingFacts:
            result.verdict === 'ABSTAINED'
              ? ['Verified official source passage for this query']
              : result.conflictAlert
              ? ['Bank-specific confirmation of KCC INR 3L vs INR 5L terms (CON-001)']
              : [],
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setEscalateStatus({ state: 'error', message: data.error || 'Could not create Case Packet.' });
      } else {
        const pkt = data.casePacket;
        if (pkt?.ticket_code) {
          saveLocalCase({
            id: pkt.id || pkt.ticket_code,
            ticket_code: pkt.ticket_code,
            farmer_name: pkt.farmer_name || 'Guest Farmer',
            language: pkt.language || lang,
            district: pkt.district || 'Pune',
            scheme_id: pkt.scheme_id ?? null,
            question: pkt.question || lastQuestion,
            reason: pkt.reason || result.escalationReason || 'Farmer requested human officer verification.',
            missing_facts: pkt.missing_facts || [],
            status: pkt.status || 'open',
            officer_notes: pkt.officer_notes || '',
            created_at: pkt.created_at || new Date().toISOString(),
          });
        }
        setEscalateStatus({
          state: 'saved',
          ticket: pkt?.ticket_code,
          message: data.message,
        });
      }
    } catch {
      setEscalateStatus({ state: 'error', message: 'Network error while creating Case Packet.' });
    }
  };

  const verdictStyle =
    result?.verdict === 'VERIFIED'
      ? 'border-emerald-400/50 bg-emerald-500/10 text-emerald-800 dark:text-emerald-300'
      : result?.verdict === 'CONFLICT'
      ? 'border-amber-400/60 bg-amber-500/10 text-amber-900 dark:text-amber-300'
      : 'border-rose-400/60 bg-rose-500/10 text-rose-800 dark:text-rose-300';

  return (
    <div className="mx-auto max-w-[960px] px-4 py-8 sm:py-10 space-y-6">
      <div className="glass-card rounded-[var(--radius-card)] p-6 sm:p-8 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border)] bg-[var(--primary-soft)] px-3 py-1 text-xs font-semibold text-[var(--primary)]">
              <ShieldCheck className="h-3.5 w-3.5" />
              {UI_COPY.hero.badge[lang]}
            </div>
            <h1 className="mt-2 font-[family-name:var(--font-display)] text-2xl font-bold text-[var(--fg)] sm:text-3xl">
              {UI_COPY.nav.copilot[lang]}
            </h1>
          </div>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            askQuestion();
          }}
          className="flex flex-col gap-3 sm:flex-row"
        >
          <div className="relative flex-1">
            <input
              type="text"
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              placeholder={UI_COPY.actions.askPlaceholder[lang]}
              className="w-full min-h-[54px] rounded-2xl border border-[var(--border-strong)] bg-[var(--surface)] px-4 pr-14 text-base text-[var(--fg)] placeholder:text-[var(--fg-subtle)] focus:border-[var(--primary)] focus:outline-none"
            />
            <button
              type="button"
              onClick={toggleVoiceInput}
              aria-label={UI_COPY.actions.speak[lang]}
              title={listening ? UI_COPY.actions.listening[lang] : UI_COPY.actions.speak[lang]}
              className={`absolute right-2 top-1/2 -translate-y-1/2 flex h-11 w-11 items-center justify-center rounded-xl transition-colors ${
                listening
                  ? 'bg-rose-600 text-white mic-listening'
                  : 'bg-[var(--primary-soft)] text-[var(--primary)] hover:opacity-90'
              }`}
            >
              {listening ? <MicOff className="h-5 w-5" /> : <Mic className="h-5 w-5" />}
            </button>
          </div>

          <button
            type="submit"
            disabled={loading || !question.trim()}
            className="inline-flex min-h-[54px] items-center justify-center gap-2 rounded-2xl bg-[var(--primary)] px-6 text-sm font-semibold text-[var(--primary-ink)] shadow-sm transition-colors hover:bg-[var(--primary-hover)] disabled:opacity-60"
          >
            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
            {UI_COPY.actions.send[lang]}
          </button>
        </form>

        {error && (
          <div className="rounded-xl border border-rose-300/60 bg-[var(--danger-soft)] px-4 py-3 text-sm text-[var(--danger)]">
            {error}
          </div>
        )}

        <div className="flex flex-wrap gap-2">
          {QUICK_PROMPTS.map((qp) => (
            <button
              key={qp.id}
              type="button"
              onClick={() => {
                const txt = qp.text[lang];
                setQuestion(txt);
                askQuestion(txt);
              }}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full border border-[var(--border)] bg-[var(--surface)] px-3.5 py-1.5 text-xs font-medium text-[var(--fg)] transition-colors hover:border-[var(--primary)] hover:bg-[var(--primary-soft)]"
            >
              <Sparkles className="h-3 w-3 text-[var(--primary)]" />
              {qp.text[lang]}
            </button>
          ))}
        </div>
      </div>

      {/* Chat question bubble */}
      {lastQuestion && (
        <div className="flex justify-end">
          <div className="max-w-[85%] rounded-2xl rounded-tr-sm bg-[var(--primary)] px-4 py-3 text-sm font-medium text-[var(--primary-ink)] shadow-sm">
            {lastQuestion}
          </div>
        </div>
      )}

      {/* Answer card */}
      {loading ? (
        <div className="glass-card rounded-[var(--radius-card)] p-6 space-y-3 animate-pulse">
          <div className="h-5 w-40 rounded bg-[var(--surface-muted)]" />
          <div className="h-6 w-3/4 rounded bg-[var(--surface-muted)]" />
          <div className="h-20 w-full rounded bg-[var(--surface-muted)]" />
        </div>
      ) : result ? (
        <section className="glass-card rounded-[var(--radius-card)] p-6 sm:p-8 space-y-5">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="space-y-2">
              <div className="flex flex-wrap items-center gap-2">
                <span className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold ${verdictStyle}`}>
                  {result.verdict === 'VERIFIED' ? (
                    <CheckCircle2 className="h-3.5 w-3.5" />
                  ) : (
                    <AlertTriangle className="h-3.5 w-3.5" />
                  )}
                  {UI_COPY.verdicts[result.verdict][lang]}
                </span>
                <span className="rounded-full bg-[var(--surface-muted)] px-2.5 py-1 text-xs font-medium uppercase text-[var(--fg-muted)]">
                  {result.intent}
                </span>
                {result.staleWarning && (
                  <span className="inline-flex items-center gap-1 rounded-full border border-amber-400/50 bg-[var(--accent-soft)] px-2.5 py-1 text-xs font-semibold text-[var(--accent)]">
                    <AlertTriangle className="h-3 w-3" /> STALE
                  </span>
                )}
              </div>
              <h2 className="text-xl font-bold text-[var(--fg)] sm:text-2xl">{result.title}</h2>
            </div>

            <button
              type="button"
              onClick={toggleReadAloud}
              aria-label={speaking ? UI_COPY.actions.stopAudio[lang] : UI_COPY.actions.readAloud[lang]}
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3.5 text-xs font-semibold text-[var(--fg)] hover:border-[var(--primary)]"
            >
              {speaking ? <Square className="h-3.5 w-3.5 text-rose-600" /> : <Volume2 className="h-4 w-4 text-[var(--primary)]" />}
              {speaking ? UI_COPY.actions.stopAudio[lang] : UI_COPY.actions.readAloud[lang]}
            </button>
          </div>

          <p className="text-base leading-relaxed text-[var(--fg)]">{result.answer}</p>

          {result.conflictAlert && (
            <div className="rounded-2xl border border-amber-400/60 bg-[var(--accent-soft)] p-4 text-sm text-[var(--fg)]">
              <div className="font-semibold flex items-center gap-2 text-[var(--accent)]">
                <AlertTriangle className="h-4 w-4" />
                Conflict Guard ({result.conflictAlert.id})
              </div>
              <p className="mt-1">{result.conflictAlert.summary[lang]}</p>
            </div>
          )}

          <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
            {result.checks.map((chk) => (
              <div
                key={chk.id}
                className={`rounded-xl border p-3 text-xs ${
                  chk.passed
                    ? 'border-emerald-400/30 bg-emerald-500/5 text-[var(--fg)]'
                    : 'border-amber-400/40 bg-[var(--accent-soft)] text-[var(--fg)]'
                }`}
              >
                <div className="flex items-center gap-1.5 font-semibold">
                  {chk.passed ? (
                    <CheckCircle2 className="h-3.5 w-3.5 text-[var(--primary)] shrink-0" />
                  ) : (
                    <XCircle className="h-3.5 w-3.5 text-[var(--accent)] shrink-0" />
                  )}
                  <span>{chk.label[lang]}</span>
                </div>
                <div className="mt-1 text-[11px] text-[var(--fg-muted)]">{chk.detail}</div>
              </div>
            ))}
          </div>

          {(result.steps.length > 0 || result.documents.length > 0) && (
            <div className="grid gap-4 md:grid-cols-2">
              {result.steps.length > 0 && (
                <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface-muted)] p-4">
                  <h3 className="text-sm font-semibold text-[var(--fg)] flex items-center gap-1.5">
                    <ArrowRight className="h-4 w-4 text-[var(--primary)]" /> What to do next
                  </h3>
                  <ol className="mt-2.5 space-y-2 text-sm text-[var(--fg-muted)] list-decimal list-inside">
                    {result.steps.map((s, idx) => (
                      <li key={idx}>{s}</li>
                    ))}
                  </ol>
                </div>
              )}
              {result.documents.length > 0 && (
                <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface-muted)] p-4">
                  <h3 className="text-sm font-semibold text-[var(--fg)] flex items-center gap-1.5">
                    <FileText className="h-4 w-4 text-[var(--primary)]" /> Documents to carry
                  </h3>
                  <ul className="mt-2.5 space-y-2 text-sm text-[var(--fg-muted)]">
                    {result.documents.map((d, idx) => (
                      <li key={idx} className="flex items-start gap-2">
                        <CheckCircle2 className="h-4 w-4 text-[var(--primary)] mt-0.5 shrink-0" />
                        <span>{d}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}

          {result.citations.length > 0 && (
            <div className="border-t border-[var(--border)] pt-4 space-y-2.5">
              <h3 className="text-xs font-semibold uppercase tracking-wide text-[var(--fg-muted)]">
                Official Sources &amp; Dates
              </h3>
              <div className="grid gap-2.5 sm:grid-cols-2">
                {result.citations.map((c) => (
                  <a
                    key={c.id}
                    href={c.url}
                    target="_blank"
                    rel="noreferrer"
                    className="flex flex-col justify-between rounded-xl border border-[var(--border)] bg-[var(--surface)] p-3 text-xs transition-colors hover:border-[var(--primary)]"
                  >
                    <div className="flex items-center justify-between gap-2 font-semibold text-[var(--fg)]">
                      <span>{c.title}</span>
                      <ExternalLink className="h-3.5 w-3.5 shrink-0 text-[var(--primary)]" />
                    </div>
                    <div className="mt-1 text-[var(--fg-muted)]">
                      {c.authority} · Last updated: <strong>{c.lastUpdated}</strong>
                    </div>
                  </a>
                ))}
              </div>
            </div>
          )}

          <div className="flex flex-wrap items-center gap-3 border-t border-[var(--border)] pt-4">
            {result.schemeId && (
              <Link
                href={`/eligibility?scheme=${result.schemeId}`}
                className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl bg-[var(--primary)] px-4 text-sm font-semibold text-[var(--primary-ink)] hover:bg-[var(--primary-hover)]"
              >
                <ClipboardCheck className="h-4 w-4" />
                {UI_COPY.actions.checkEligibility[lang]}
              </Link>
            )}
            <button
              type="button"
              onClick={handleEscalate}
              disabled={escalateStatus.state === 'saving' || escalateStatus.state === 'saved'}
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-amber-400/60 bg-[var(--accent-soft)] px-4 text-sm font-semibold text-[var(--accent)] disabled:opacity-60"
            >
              {escalateStatus.state === 'saving' ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <LifeBuoy className="h-4 w-4" />
              )}
              {escalateStatus.state === 'saved'
                ? `Escalated (${escalateStatus.ticket})`
                : UI_COPY.actions.talkToOfficer[lang]}
            </button>
          </div>

          {escalateStatus.state === 'saved' && (
            <div className="rounded-xl border border-emerald-400/40 bg-emerald-500/10 px-4 py-3 text-sm text-[var(--fg)]">
              Case Packet <strong>{escalateStatus.ticket}</strong> created.{' '}
              <Link href="/cases" className="underline font-semibold text-[var(--primary)]">
                View Case Packets →
              </Link>
            </div>
          )}

          <p className="text-xs text-[var(--fg-subtle)]">{UI_COPY.disclaimer[lang]}</p>
        </section>
      ) : null}
    </div>
  );
}

export default function CopilotPage() {
  return (
    <Suspense fallback={<div className="py-16 text-center text-sm text-[var(--fg-muted)]">Loading Copilot...</div>}>
      <CopilotContent />
    </Suspense>
  );
}
