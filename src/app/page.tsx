'use client';

import { useState, useRef } from 'react';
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

export default function HomePage() {
  const { lang, user, profile } = useApp();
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
        setEscalateStatus({
          state: 'saved',
          ticket: data.casePacket?.ticket_code,
          message: data.message,
        });
      }
    } catch {
      setEscalateStatus({ state: 'error', message: 'Network error while creating Case Packet.' });
    }
  };

  const verdictStyle =
    result?.verdict === 'VERIFIED'
      ? 'border-emerald-300 bg-emerald-50 text-emerald-900'
      : result?.verdict === 'CONFLICT'
      ? 'border-amber-300 bg-amber-50 text-amber-900'
      : 'border-rose-300 bg-rose-50 text-rose-900';

  return (
    <div className="space-y-8">
      {/* Hero section */}
      <section className="rounded-3xl border border-[#d5e0d0] bg-gradient-to-br from-[#ffffff] via-[#f7fbf5] to-[#ebf4e7] p-6 shadow-sm sm:p-10">
        <div className="max-w-3xl space-y-4">
          <div className="inline-flex items-center gap-2 rounded-full border border-[#c3d9bc] bg-[#e6f2e2] px-3 py-1 text-xs font-semibold text-[#14532d]">
            <ShieldCheck className="h-3.5 w-3.5" />
            {UI_COPY.hero.badge[lang]}
          </div>

          <h1 className="text-3xl font-bold tracking-tight text-[#142218] sm:text-5xl">
            {UI_COPY.hero.title[lang]}
          </h1>

          <p className="text-base leading-relaxed text-[#3f5344] sm:text-lg">
            {UI_COPY.hero.subtitle[lang]}
          </p>
        </div>

        {/* Input box */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            askQuestion();
          }}
          className="mt-7 flex flex-col gap-3 sm:flex-row"
        >
          <div className="relative flex-1">
            <input
              type="text"
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              placeholder={UI_COPY.actions.askPlaceholder[lang]}
              className="w-full rounded-2xl border border-[#b9cbb3] bg-white px-4 py-3.5 pr-12 text-base text-[#142218] shadow-sm placeholder:text-[#6e8173] focus:border-[#166534] focus:outline-none"
            />
            <button
              type="button"
              onClick={toggleVoiceInput}
              aria-label={UI_COPY.actions.speak[lang]}
              title={listening ? UI_COPY.actions.listening[lang] : UI_COPY.actions.speak[lang]}
              className={`absolute right-2 top-1/2 -translate-y-1/2 rounded-xl p-2 transition-colors ${
                listening
                  ? 'bg-rose-600 text-white animate-pulse'
                  : 'bg-[#eef3ea] text-[#166534] hover:bg-[#dce8d7]'
              }`}
            >
              {listening ? <MicOff className="h-5 w-5" /> : <Mic className="h-5 w-5" />}
            </button>
          </div>

          <button
            type="submit"
            disabled={loading || !question.trim()}
            className="inline-flex items-center justify-center gap-2 rounded-2xl bg-[#166534] px-6 py-3.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#14532d] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
            {UI_COPY.actions.send[lang]}
          </button>
        </form>

        {error && (
          <div className="mt-3 rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-sm text-rose-800">
            {error}
          </div>
        )}

        {/* Quick prompts */}
        <div className="mt-5 flex flex-wrap gap-2">
          {QUICK_PROMPTS.map((qp) => (
            <button
              key={qp.id}
              type="button"
              onClick={() => {
                const txt = qp.text[lang];
                setQuestion(txt);
                askQuestion(txt);
              }}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#cddbc7] bg-white px-3.5 py-1.5 text-xs font-medium text-[#2c3f31] transition-colors hover:border-[#166534] hover:bg-[#eef3ea]"
            >
              <Sparkles className="h-3 w-3 text-[#166534]" />
              {qp.text[lang]}
            </button>
          ))}
        </div>
      </section>

      {/* Pipeline Result */}
      {result && (
        <section className="space-y-4">
          <div className="rounded-3xl border border-[#d5e0d0] bg-white p-6 shadow-sm sm:p-8">
            {/* Header row */}
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="space-y-2">
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold ${verdictStyle}`}
                  >
                    {result.verdict === 'VERIFIED' ? (
                      <CheckCircle2 className="h-3.5 w-3.5" />
                    ) : (
                      <AlertTriangle className="h-3.5 w-3.5" />
                    )}
                    {UI_COPY.verdicts[result.verdict][lang]}
                  </span>
                  <span className="rounded-full bg-[#eef3ea] px-2.5 py-1 text-xs font-medium uppercase text-[#3c5041]">
                    Intent: {result.intent}
                  </span>
                  {result.staleWarning && (
                    <span className="inline-flex items-center gap-1 rounded-full border border-amber-300 bg-amber-50 px-2.5 py-1 text-xs font-semibold text-amber-900">
                      <AlertTriangle className="h-3 w-3" />
                      Stale Source Flag
                    </span>
                  )}
                </div>

                <h2 className="text-xl font-bold text-[#142218] sm:text-2xl">{result.title}</h2>
              </div>

              <button
                type="button"
                onClick={toggleReadAloud}
                className="inline-flex items-center gap-1.5 rounded-xl border border-[#c8d6c2] bg-[#f6f8f4] px-3 py-2 text-xs font-semibold text-[#142218] hover:bg-[#e7efe3]"
              >
                {speaking ? <Square className="h-3.5 w-3.5 text-rose-600" /> : <Volume2 className="h-3.5 w-3.5 text-[#166534]" />}
                {speaking ? UI_COPY.actions.stopAudio[lang] : UI_COPY.actions.readAloud[lang]}
              </button>
            </div>

            <p className="mt-4 text-base leading-relaxed text-[#223226]">{result.answer}</p>

            {/* Conflict banner */}
            {result.conflictAlert && (
              <div className="mt-5 rounded-2xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-950">
                <div className="font-semibold flex items-center gap-2">
                  <AlertTriangle className="h-4 w-4 text-amber-700" />
                  Conflict Guard ({result.conflictAlert.id})
                </div>
                <p className="mt-1">{result.conflictAlert.summary[lang]}</p>
              </div>
            )}

            {/* Verifier 4-Gate Check Strip */}
            <div className="mt-6 grid gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
              {result.checks.map((chk) => (
                <div
                  key={chk.id}
                  className={`rounded-xl border p-3 text-xs ${
                    chk.passed
                      ? 'border-emerald-200 bg-emerald-50/70 text-emerald-950'
                      : 'border-amber-200 bg-amber-50/70 text-amber-950'
                  }`}
                >
                  <div className="flex items-center gap-1.5 font-semibold">
                    {chk.passed ? (
                      <CheckCircle2 className="h-3.5 w-3.5 text-emerald-700 shrink-0" />
                    ) : (
                      <XCircle className="h-3.5 w-3.5 text-amber-700 shrink-0" />
                    )}
                    <span>{chk.label[lang]}</span>
                  </div>
                  <div className="mt-1 text-[11px] opacity-80">{chk.detail}</div>
                </div>
              ))}
            </div>

            {/* Steps & Documents */}
            {(result.steps.length > 0 || result.documents.length > 0) && (
              <div className="mt-6 grid gap-4 md:grid-cols-2">
                {result.steps.length > 0 && (
                  <div className="rounded-2xl border border-[#e0e8dc] bg-[#f9fbf8] p-4">
                    <h3 className="text-sm font-semibold text-[#142218] flex items-center gap-1.5">
                      <ArrowRight className="h-4 w-4 text-[#166534]" />
                      What to do next
                    </h3>
                    <ol className="mt-2.5 space-y-2 text-sm text-[#2c3f31] list-decimal list-inside">
                      {result.steps.map((s, idx) => (
                        <li key={idx}>{s}</li>
                      ))}
                    </ol>
                  </div>
                )}

                {result.documents.length > 0 && (
                  <div className="rounded-2xl border border-[#e0e8dc] bg-[#f9fbf8] p-4">
                    <h3 className="text-sm font-semibold text-[#142218] flex items-center gap-1.5">
                      <FileText className="h-4 w-4 text-[#166534]" />
                      Documents to carry
                    </h3>
                    <ul className="mt-2.5 space-y-2 text-sm text-[#2c3f31]">
                      {result.documents.map((d, idx) => (
                        <li key={idx} className="flex items-start gap-2">
                          <CheckCircle2 className="h-4 w-4 text-[#166534] mt-0.5 shrink-0" />
                          <span>{d}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            )}

            {/* Official Citations */}
            {result.citations.length > 0 && (
              <div className="mt-6 border-t border-[#e5ede1] pt-5">
                <h3 className="text-xs font-semibold uppercase tracking-wide text-[#4b6050]">
                  Official Sources & Dates
                </h3>
                <div className="mt-2.5 grid gap-2.5 sm:grid-cols-2">
                  {result.citations.map((c) => (
                    <a
                      key={c.id}
                      href={c.url}
                      target="_blank"
                      rel="noreferrer"
                      className="flex flex-col justify-between rounded-xl border border-[#d5e0d0] bg-[#f9fbf8] p-3 text-xs transition-colors hover:border-[#166534]"
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2 font-semibold text-[#142218]">
                          <span>{c.title}</span>
                          <ExternalLink className="h-3.5 w-3.5 shrink-0 text-[#166534]" />
                        </div>
                        <div className="mt-0.5 text-[#4b6050]">{c.authority}</div>
                      </div>
                      <div className="mt-2 flex items-center gap-2 text-[11px] font-medium text-[#2c3f31]">
                        <span>Last updated: {c.lastUpdated}</span>
                        {c.isStale && (
                          <span className="rounded bg-amber-100 px-1.5 py-0.5 text-amber-900">
                            Verify latest circular
                          </span>
                        )}
                      </div>
                    </a>
                  ))}
                </div>
              </div>
            )}

            {/* Action buttons & Escalation */}
            <div className="mt-6 flex flex-wrap items-center gap-3 border-t border-[#e5ede1] pt-5">
              {result.schemeId && (
                <Link
                  href={`/eligibility?scheme=${result.schemeId}`}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#166534] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#14532d]"
                >
                  <ClipboardCheck className="h-4 w-4" />
                  {UI_COPY.actions.checkEligibility[lang]}
                </Link>
              )}

              <button
                type="button"
                onClick={handleEscalate}
                disabled={escalateStatus.state === 'saving' || escalateStatus.state === 'saved'}
                className="inline-flex items-center gap-1.5 rounded-xl border border-[#b45309]/40 bg-[#fef3c7] px-4 py-2.5 text-sm font-semibold text-[#78350f] hover:bg-[#fde68a] disabled:opacity-60"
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
              <div className="mt-3 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-900">
                Case Packet <strong>{escalateStatus.ticket}</strong> created and stored in Supabase.{' '}
                <Link href="/cases" className="underline font-semibold">
                  View Case Packets →
                </Link>
              </div>
            )}

            {escalateStatus.state === 'error' && (
              <div className="mt-3 rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-sm text-rose-800">
                {escalateStatus.message}
              </div>
            )}

            <p className="mt-5 text-xs text-[#5b6f60]">{UI_COPY.disclaimer[lang]}</p>
          </div>
        </section>
      )}

      {/* Quick Action Cards */}
      <section className="grid gap-4 sm:grid-cols-3">
        <Link
          href="/eligibility"
          className="group rounded-2xl border border-[#d5e0d0] bg-white p-5 shadow-sm transition-all hover:border-[#166534] hover:shadow-md"
        >
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#e6f2e2] text-[#166534]">
            <ClipboardCheck className="h-5 w-5" />
          </div>
          <h3 className="mt-4 text-base font-bold text-[#142218]">Policy-as-Code Eligibility</h3>
          <p className="mt-1 text-sm text-[#4b6050]">
            5 simple questions evaluated by versioned YAML rules for PM-KISAN, PMFBY & KCC — zero LLM guessing.
          </p>
        </Link>

        <Link
          href="/weather"
          className="group rounded-2xl border border-[#d5e0d0] bg-white p-5 shadow-sm transition-all hover:border-[#166534] hover:shadow-md"
        >
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-50 text-amber-700">
            <Sparkles className="h-5 w-5" />
          </div>
          <h3 className="mt-4 text-base font-bold text-[#142218]">Live Agromet Weather</h3>
          <p className="mt-1 text-sm text-[#4b6050]">
            Real-time district weather telemetry with timestamped irrigation, spray & disease advisories.
          </p>
        </Link>

        <Link
          href="/eval"
          className="group rounded-2xl border border-[#d5e0d0] bg-white p-5 shadow-sm transition-all hover:border-[#166534] hover:shadow-md"
        >
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-sky-50 text-sky-700">
            <ShieldCheck className="h-5 w-5" />
          </div>
          <h3 className="mt-4 text-base font-bold text-[#142218]">Provable Trust Lab</h3>
          <p className="mt-1 text-sm text-[#4b6050]">
            Run the live golden test suite verifying 0% invented eligibility, conflict detection, and multilingual parity.
          </p>
        </Link>
      </section>
    </div>
  );
}
