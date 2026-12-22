'use client';

import { Suspense, useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import {
  CheckCircle2,
  XCircle,
  AlertTriangle,
  ExternalLink,
  Loader2,
  FileText,
  LifeBuoy,
  ShieldCheck,
} from 'lucide-react';
import { useApp } from '@/components/AppProvider';
import { UI_COPY } from '@/lib/i18n';
import type { EligibilityResult, SchemeRule } from '@/lib/rules';

function EligibilityContent() {
  const { lang, user, profile } = useApp();
  const searchParams = useSearchParams();
  const [rules, setRules] = useState<SchemeRule[]>([]);
  const [selectedId, setSelectedId] = useState<string>('pm-kisan');
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [loadingRules, setLoadingRules] = useState(true);
  const [evaluating, setEvaluating] = useState(false);
  const [result, setResult] = useState<EligibilityResult | null>(null);
  const [escalateMsg, setEscalateMsg] = useState<string | null>(null);

  useEffect(() => {
    fetch('/api/rules')
      .then((r) => r.json())
      .then((d) => {
        const list: SchemeRule[] = d.rules || [];
        setRules(list);
        const initial = searchParams.get('scheme');
        if (initial && list.some((s) => s.id === initial)) {
          setSelectedId(initial);
        } else if (list[0]) {
          setSelectedId(list[0].id);
        }
      })
      .finally(() => setLoadingRules(false));
  }, [searchParams]);

  const activeRule = rules.find((r) => r.id === selectedId);

  const handleSelectScheme = (id: string) => {
    setSelectedId(id);
    setAnswers({});
    setResult(null);
    setEscalateMsg(null);
  };

  const handleEvaluate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeRule) return;
    setEvaluating(true);
    setEscalateMsg(null);
    try {
      const res = await fetch('/api/eligibility', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          schemeId: activeRule.id,
          answers,
          language: lang,
        }),
      });
      const data = await res.json();
      if (res.ok) setResult(data);
    } finally {
      setEvaluating(false);
    }
  };

  const handleEscalate = async () => {
    if (!result) return;
    const res = await fetch('/api/cases', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        farmerName: profile?.full_name || user?.email?.split('@')[0] || 'Guest Farmer',
        language: lang,
        district: profile?.district || 'Pune',
        schemeId: result.schemeId,
        question: `Eligibility check escalation for ${result.schemeName} (rule v${result.ruleVersion})`,
        reason: `Verdict: ${result.verdict}. Missing facts or source conflict require officer confirmation.`,
        answersGiven: answers,
        missingFacts: result.missingFacts,
      }),
    });
    const data = await res.json();
    if (res.ok) {
      setEscalateMsg(`Case Packet ${data.casePacket?.ticket_code} saved for KVK/CSC officer review.`);
    } else {
      setEscalateMsg(data.error || 'Could not create Case Packet.');
    }
  };

  if (loadingRules) {
    return (
      <div className="flex items-center justify-center py-20 text-[#4b6050]">
        <Loader2 className="mr-2 h-5 w-5 animate-spin" /> Loading Policy-as-Code YAML rules...
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-[1200px] px-4 py-8 sm:py-10 space-y-6">
      <div className="space-y-2">
        <div className="inline-flex items-center gap-1.5 rounded-full bg-[#e6f2e2] px-3 py-1 text-xs font-semibold text-[#14532d]">
          <ShieldCheck className="h-3.5 w-3.5" />
          Policy-as-Code · Versioned YAML Rules
        </div>
        <h1 className="text-2xl font-bold text-[#142218] sm:text-3xl">
          {UI_COPY.nav.eligibility[lang]}
        </h1>
        <p className="text-sm text-[#4b6050] max-w-2xl">
          Eligibility is computed deterministically by versioned YAML rules stored in Git (`rules/*.yaml`). Every clause links directly to its official source — the LLM never guesses eligibility.
        </p>
      </div>

      {/* Scheme selector */}
      <div className="grid gap-3 sm:grid-cols-3">
        {rules.map((r) => {
          const active = r.id === selectedId;
          return (
            <button
              key={r.id}
              type="button"
              onClick={() => handleSelectScheme(r.id)}
              className={`rounded-2xl border p-4 text-left transition-all ${
                active
                  ? 'border-[#166534] bg-[#166534] text-white shadow-sm'
                  : 'border-[#d5e0d0] bg-white text-[#142218] hover:border-[#166534]'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-bold">{r.name[lang]}</span>
                <span
                  className={`rounded-md px-1.5 py-0.5 text-[10px] font-mono ${
                    active ? 'bg-white/20 text-white' : 'bg-[#eef3ea] text-[#3c5041]'
                  }`}
                >
                  v{r.version}
                </span>
              </div>
              <p className={`mt-1.5 text-xs ${active ? 'text-emerald-100' : 'text-[#4b6050]'}`}>
                {r.benefit[lang]}
              </p>
            </button>
          );
        })}
      </div>

      {activeRule && (
        <form
          onSubmit={handleEvaluate}
          className="rounded-3xl border border-[#d5e0d0] bg-white p-6 shadow-sm space-y-6"
        >
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#e5ede1] pb-4">
            <div>
              <h2 className="text-lg font-bold text-[#142218]">{activeRule.name[lang]}</h2>
              <p className="text-xs text-[#4b6050]">
                Source: {activeRule.source_title} · Updated: {activeRule.last_updated}
              </p>
            </div>
            <a
              href={activeRule.portal_url}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#166534] hover:underline"
            >
              Official Portal <ExternalLink className="h-3.5 w-3.5" />
            </a>
          </div>

          {activeRule.conflict_alert && (
            <div className="rounded-2xl border border-amber-300 bg-amber-50 p-4 text-xs text-amber-950">
              <div className="font-semibold flex items-center gap-1.5">
                <AlertTriangle className="h-4 w-4 text-amber-700" />
                {activeRule.conflict_alert.id}: Dual-Source Conflict Notice
              </div>
              <p className="mt-1">{activeRule.conflict_alert.summary[lang]}</p>
            </div>
          )}

          <div className="space-y-4">
            {activeRule.questions.map((q, idx) => {
              const val = answers[q.id] || '';
              return (
                <div
                  key={q.id}
                  className="rounded-2xl border border-[#e0e8dc] bg-[#f9fbf8] p-4 space-y-2.5"
                >
                  <div className="flex items-start justify-between gap-2">
                    <p className="text-sm font-medium text-[#142218]">
                      <span className="mr-1.5 text-[#166534] font-bold">{idx + 1}.</span>
                      {q.text[lang]}
                    </p>
                    <a
                      href={q.source_url}
                      target="_blank"
                      rel="noreferrer"
                      className="shrink-0 text-[10px] font-medium text-[#4b6050] hover:text-[#166534] underline"
                    >
                      {q.clause}
                    </a>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    {(['yes', 'no', 'unsure'] as const).map((opt) => (
                      <button
                        key={opt}
                        type="button"
                        onClick={() => setAnswers((prev) => ({ ...prev, [q.id]: opt }))}
                        className={`rounded-xl px-4 py-2 text-xs font-semibold border transition-colors ${
                          val === opt
                            ? opt === 'yes'
                              ? 'border-emerald-700 bg-emerald-700 text-white'
                              : opt === 'no'
                              ? 'border-rose-700 bg-rose-700 text-white'
                              : 'border-amber-600 bg-amber-600 text-white'
                            : 'border-[#c8d6c2] bg-white text-[#2c3f31] hover:bg-[#eef3ea]'
                        }`}
                      >
                        {opt === 'yes'
                          ? lang === 'mr' ? 'होय' : lang === 'hi' ? 'हाँ' : 'Yes'
                          : opt === 'no'
                          ? lang === 'mr' ? 'नाही' : lang === 'hi' ? 'नहीं' : 'No'
                          : lang === 'mr' ? 'खात्री नाही' : lang === 'hi' ? 'पता नहीं' : 'Not sure'}
                      </button>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>

          <button
            type="submit"
            disabled={evaluating}
            className="inline-flex items-center gap-2 rounded-2xl bg-[#166534] px-6 py-3 text-sm font-semibold text-white shadow-sm hover:bg-[#14532d] disabled:opacity-60"
          >
            {evaluating && <Loader2 className="h-4 w-4 animate-spin" />}
            Run YAML Rule Check
          </button>
        </form>
      )}

      {result && (
        <section className="rounded-3xl border border-[#d5e0d0] bg-white p-6 shadow-sm space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              {result.verdict === 'ELIGIBLE' ? (
                <CheckCircle2 className="h-6 w-6 text-emerald-700" />
              ) : result.verdict === 'NOT_ELIGIBLE' ? (
                <XCircle className="h-6 w-6 text-rose-700" />
              ) : (
                <AlertTriangle className="h-6 w-6 text-amber-600" />
              )}
              <div>
                <h3 className="text-xl font-bold text-[#142218]">
                  {UI_COPY.verdicts[result.verdict][lang]}
                </h3>
                <p className="text-xs text-[#4b6050]">
                  {result.schemeName} · Rule v{result.ruleVersion} · Updated {result.lastUpdated}
                  {result.isStale ? ' (Stale flag — verify latest circular)' : ''}
                </p>
              </div>
            </div>

            {result.verdict !== 'ELIGIBLE' && (
              <button
                type="button"
                onClick={handleEscalate}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#fef3c7] border border-amber-300 px-4 py-2 text-xs font-semibold text-amber-900 hover:bg-amber-200"
              >
                <LifeBuoy className="h-4 w-4" />
                Escalate Case Packet
              </button>
            )}
          </div>

          {escalateMsg && (
            <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-sm text-emerald-900">
              {escalateMsg}{' '}
              <Link href="/cases" className="font-semibold underline">
                Open Cases →
              </Link>
            </div>
          )}

          {/* Clause-by-clause audit trace */}
          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wide text-[#4b6050] mb-2">
              Clause Audit Trace
            </h4>
            <div className="space-y-2">
              {result.clauseTrace.map((t) => (
                <div
                  key={t.questionId}
                  className="flex flex-wrap items-start justify-between gap-2 rounded-xl border border-[#e0e8dc] bg-[#f9fbf8] p-3 text-xs"
                >
                  <div>
                    <div className="font-semibold text-[#142218]">{t.clause}</div>
                    <div className="text-[#4b6050] mt-0.5">{t.note}</div>
                  </div>
                  <span
                    className={`rounded-full px-2.5 py-0.5 font-semibold ${
                      t.outcome === 'PASS'
                        ? 'bg-emerald-100 text-emerald-800'
                        : t.outcome === 'FAIL'
                        ? 'bg-rose-100 text-rose-800'
                        : t.outcome === 'MISSING'
                        ? 'bg-amber-100 text-amber-900'
                        : 'bg-slate-100 text-slate-700'
                    }`}
                  >
                    {t.outcome} ({t.answer})
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Documents & steps */}
          <div className="grid gap-4 md:grid-cols-2">
            <div className="rounded-2xl border border-[#e0e8dc] bg-[#f9fbf8] p-4">
              <h4 className="text-sm font-semibold text-[#142218] flex items-center gap-1.5">
                <FileText className="h-4 w-4 text-[#166534]" /> Documents to carry
              </h4>
              <ul className="mt-2 space-y-1.5 text-sm text-[#2c3f31]">
                {result.documents.map((d, i) => (
                  <li key={i} className="flex items-start gap-2">
                    <CheckCircle2 className="h-4 w-4 text-[#166534] mt-0.5 shrink-0" />
                    <span>{d}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-2xl border border-[#e0e8dc] bg-[#f9fbf8] p-4">
              <h4 className="text-sm font-semibold text-[#142218]">Ordered application steps</h4>
              <ol className="mt-2 space-y-1.5 text-sm text-[#2c3f31] list-decimal list-inside">
                {result.steps.map((s, i) => (
                  <li key={i}>{s}</li>
                ))}
              </ol>
            </div>
          </div>

          <p className="text-xs text-[#5b6f60]">{UI_COPY.disclaimer[lang]}</p>
        </section>
      )}
    </div>
  );
}

export default function EligibilityPage() {
  return (
    <Suspense fallback={<div className="py-12 text-center text-sm text-[#4b6050]">Loading...</div>}>
      <EligibilityContent />
    </Suspense>
  );
}
