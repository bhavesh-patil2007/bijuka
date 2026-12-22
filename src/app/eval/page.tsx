'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { ShieldCheck, CheckCircle2, XCircle, Loader2, RefreshCw } from 'lucide-react';
import type { EvalSummary } from '@/lib/eval';

export default function EvalPage() {
  const [summary, setSummary] = useState<EvalSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const runEval = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/eval', { cache: 'no-store' });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      setSummary(data);
    } catch {
      setError('Unable to run Trust Lab evaluation suite right now.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    runEval();
  }, []);

  return (
    <div className="mx-auto max-w-[1200px] px-4 py-8 sm:py-10 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border)] bg-[var(--primary-soft)] px-3 py-1 text-xs font-semibold text-[var(--primary)]">
            <ShieldCheck className="h-3.5 w-3.5" />
            Provable Trust Evaluation Suite · FR-019
          </div>
          <h1 className="mt-2 font-[family-name:var(--font-display)] text-2xl font-bold text-[var(--fg)] sm:text-3xl">
            Bijuka Trust Lab
          </h1>
          <p className="text-sm text-[var(--fg-muted)] max-w-2xl">
            Live execution of Bijuka&apos;s golden verification suite covering abstention, KCC conflict detection, freshness flags, YAML rule loading, and multilingual parity.
          </p>
        </div>

        <button
          type="button"
          onClick={runEval}
          disabled={loading}
          className="inline-flex min-h-[46px] items-center gap-2 rounded-xl bg-[var(--primary)] px-5 text-sm font-semibold text-[var(--primary-ink)] hover:bg-[var(--primary-hover)] disabled:opacity-60"
        >
          <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
          Re-run Suite
        </button>
      </div>

      {error && (
        <div className="rounded-xl border border-rose-300/60 bg-[var(--danger-soft)] px-4 py-3 text-sm text-[var(--danger)]">
          {error}
        </div>
      )}

      {loading && !summary ? (
        <div className="flex items-center justify-center py-20 text-[var(--fg-muted)]">
          <Loader2 className="mr-2 h-5 w-5 animate-spin" /> Running golden test cases...
        </div>
      ) : summary ? (
        <>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="glass-card rounded-[var(--radius-card)] p-5">
              <div className="text-xs font-medium text-[var(--fg-muted)]">Tests Passed</div>
              <div className="mt-1 font-mono text-3xl font-bold text-[var(--primary)]">
                {summary.passed}/{summary.total}
              </div>
            </div>
            <div className="glass-card rounded-[var(--radius-card)] p-5">
              <div className="text-xs font-medium text-[var(--fg-muted)]">Invented Eligibility Rate</div>
              <div className="mt-1 font-mono text-3xl font-bold text-[var(--primary)]">
                {summary.inventedEligibilityRate}%
              </div>
              <div className="text-[11px] text-[var(--fg-subtle)]">Target: 0% · live</div>
            </div>
            <div className="glass-card rounded-[var(--radius-card)] p-5">
              <div className="text-xs font-medium text-[var(--fg-muted)]">Citation Precision</div>
              <div className="mt-1 font-mono text-3xl font-bold text-[var(--primary)]">
                {summary.citationPrecision}%
              </div>
              <div className="text-[11px] text-[var(--fg-subtle)]">Target: &gt;= 90% · live</div>
            </div>
            <div className="glass-card rounded-[var(--radius-card)] p-5">
              <div className="text-xs font-medium text-[var(--fg-muted)]">Prototype Languages</div>
              <div className="mt-1 font-mono text-3xl font-bold text-[var(--fg)]">3</div>
              <div className="text-[11px] text-[var(--fg-subtle)]">EN · हिन्दी · मराठी</div>
            </div>
          </div>

          <div className="glass-card overflow-x-auto rounded-[var(--radius-card)]">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-[var(--border)] bg-[var(--surface-muted)] text-xs uppercase text-[var(--fg-muted)]">
                <tr>
                  <th className="px-4 py-3">Test ID</th>
                  <th className="px-4 py-3">Req</th>
                  <th className="px-4 py-3">Scenario</th>
                  <th className="px-4 py-3">Expected</th>
                  <th className="px-4 py-3">Actual</th>
                  <th className="px-4 py-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border)]">
                {summary.cases.map((tc) => (
                  <tr key={tc.id} className="hover:bg-[var(--surface-muted)]/60">
                    <td className="px-4 py-3 font-mono text-xs font-bold text-[var(--fg)]">{tc.id}</td>
                    <td className="px-4 py-3 text-xs text-[var(--fg-muted)]">{tc.reqId}</td>
                    <td className="px-4 py-3 text-xs font-medium text-[var(--fg)]">{tc.scenario}</td>
                    <td className="px-4 py-3 text-xs text-[var(--fg-muted)]">{tc.expected}</td>
                    <td className="px-4 py-3 font-mono text-xs text-[var(--fg-muted)]">{tc.actual}</td>
                    <td className="px-4 py-3">
                      {tc.passed ? (
                        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-xs font-semibold text-emerald-800 dark:text-emerald-300">
                          <CheckCircle2 className="h-3.5 w-3.5" /> PASS
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 rounded-full bg-rose-500/15 px-2.5 py-0.5 text-xs font-semibold text-rose-800 dark:text-rose-300">
                          <XCircle className="h-3.5 w-3.5" /> FAIL
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="text-xs text-[var(--fg-subtle)]">
            Want to test live queries? Open the{' '}
            <Link href="/copilot" className="font-semibold text-[var(--primary)] underline">
              Bijuka Copilot →
            </Link>
          </div>
        </>
      ) : null}
    </div>
  );
}
