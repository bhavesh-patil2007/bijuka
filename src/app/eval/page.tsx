'use client';

import { useEffect, useState } from 'react';
import { ShieldCheck, CheckCircle2, XCircle, Loader2, RefreshCw } from 'lucide-react';
import type { EvalSummary } from '@/lib/eval';

export default function EvalPage() {
  const [summary, setSummary] = useState<EvalSummary | null>(null);
  const [loading, setLoading] = useState(true);

  const runEval = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/eval', { cache: 'no-store' });
      const data = await res.json();
      setSummary(data);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    runEval();
  }, []);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 rounded-full bg-sky-50 border border-sky-200 px-3 py-1 text-xs font-semibold text-sky-900">
            <ShieldCheck className="h-3.5 w-3.5" />
            Provable Trust Evaluation Suite · FR-019
          </div>
          <h1 className="mt-2 text-2xl font-bold text-[#142218] sm:text-3xl">
            Bijuka Trust Lab
          </h1>
          <p className="text-sm text-[#4b6050]">
            Live execution of Bijuka&apos;s golden verification suite covering abstention, KCC conflict detection, freshness flags, YAML rule loading, and multilingual parity.
          </p>
        </div>

        <button
          type="button"
          onClick={runEval}
          disabled={loading}
          className="inline-flex items-center gap-2 rounded-xl bg-[#166534] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#14532d] disabled:opacity-60"
        >
          <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
          Re-run Suite
        </button>
      </div>

      {loading && !summary ? (
        <div className="flex items-center justify-center py-20 text-[#4b6050]">
          <Loader2 className="mr-2 h-5 w-5 animate-spin" /> Running golden test cases...
        </div>
      ) : summary ? (
        <>
          <div className="grid gap-4 sm:grid-cols-4">
            <div className="rounded-2xl border border-[#d5e0d0] bg-white p-5 shadow-sm">
              <div className="text-xs font-medium text-[#4b6050]">Tests Passed</div>
              <div className="mt-1 text-3xl font-bold text-emerald-700">
                {summary.passed}/{summary.total}
              </div>
            </div>
            <div className="rounded-2xl border border-[#d5e0d0] bg-white p-5 shadow-sm">
              <div className="text-xs font-medium text-[#4b6050]">Invented Eligibility Rate</div>
              <div className="mt-1 text-3xl font-bold text-emerald-700">
                {summary.inventedEligibilityRate}%
              </div>
              <div className="text-[11px] text-[#5b6f60]">Target: 0%</div>
            </div>
            <div className="rounded-2xl border border-[#d5e0d0] bg-white p-5 shadow-sm">
              <div className="text-xs font-medium text-[#4b6050]">Citation Precision</div>
              <div className="mt-1 text-3xl font-bold text-emerald-700">
                {summary.citationPrecision}%
              </div>
              <div className="text-[11px] text-[#5b6f60]">Target: &gt;= 90%</div>
            </div>
            <div className="rounded-2xl border border-[#d5e0d0] bg-white p-5 shadow-sm">
              <div className="text-xs font-medium text-[#4b6050]">Prototype Languages</div>
              <div className="mt-1 text-3xl font-bold text-[#142218]">3</div>
              <div className="text-[11px] text-[#5b6f60]">EN · हिन्दी · मराठी</div>
            </div>
          </div>

          <div className="overflow-x-auto rounded-3xl border border-[#d5e0d0] bg-white shadow-sm">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-[#e5ede1] bg-[#f6f8f4] text-xs uppercase text-[#4b6050]">
                <tr>
                  <th className="px-4 py-3">Test ID</th>
                  <th className="px-4 py-3">Req</th>
                  <th className="px-4 py-3">Scenario</th>
                  <th className="px-4 py-3">Expected</th>
                  <th className="px-4 py-3">Actual</th>
                  <th className="px-4 py-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#eef3ea]">
                {summary.cases.map((tc) => (
                  <tr key={tc.id} className="hover:bg-[#fafcf9]">
                    <td className="px-4 py-3 font-mono text-xs font-bold text-[#142218]">{tc.id}</td>
                    <td className="px-4 py-3 text-xs text-[#4b6050]">{tc.reqId}</td>
                    <td className="px-4 py-3 text-xs font-medium text-[#142218]">{tc.scenario}</td>
                    <td className="px-4 py-3 text-xs text-[#4b6050]">{tc.expected}</td>
                    <td className="px-4 py-3 font-mono text-xs text-[#2c3f31]">{tc.actual}</td>
                    <td className="px-4 py-3">
                      {tc.passed ? (
                        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-semibold text-emerald-800">
                          <CheckCircle2 className="h-3.5 w-3.5" /> PASS
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 rounded-full bg-rose-100 px-2.5 py-0.5 text-xs font-semibold text-rose-800">
                          <XCircle className="h-3.5 w-3.5" /> FAIL
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      ) : null}
    </div>
  );
}
