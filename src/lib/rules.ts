import fs from 'fs';
import path from 'path';
import { load as parseYaml } from 'js-yaml';
import type { Language, LocalizedText } from './i18n';

export interface RuleQuestion {
  id: string;
  text: LocalizedText;
  type: 'boolean' | 'tristate';
  required_value?: boolean | null;
  recommended_value?: boolean | null;
  clause: string;
  source_url: string;
  fail_reason?: LocalizedText;
  missing_note?: LocalizedText;
}

export interface SchemeRule {
  id: string;
  version: string;
  name: LocalizedText;
  benefit: LocalizedText;
  portal_url: string;
  source_title: string;
  last_updated: string;
  stale_threshold_days: number;
  conflict_alert?: {
    id: string;
    summary: LocalizedText;
    sources: Array<{ label: string; date: string; claim: string; url: string }>;
  };
  questions: RuleQuestion[];
  documents: LocalizedText[];
  steps: LocalizedText[];
}

export interface ClauseTraceItem {
  questionId: string;
  clause: string;
  sourceUrl: string;
  answer: string;
  outcome: 'PASS' | 'FAIL' | 'MISSING' | 'INFO';
  note: string;
}

export interface EligibilityResult {
  schemeId: string;
  schemeName: string;
  ruleVersion: string;
  sourceTitle: string;
  lastUpdated: string;
  isStale: boolean;
  portalUrl: string;
  verdict: 'ELIGIBLE' | 'NOT_ELIGIBLE' | 'ASK_OFFICER';
  clauseTrace: ClauseTraceItem[];
  missingFacts: string[];
  documents: string[];
  steps: string[];
  conflictAlert?: {
    id: string;
    summary: string;
    sources: Array<{ label: string; date: string; claim: string; url: string }>;
  };
}

const RULES_DIR = path.join(process.cwd(), 'rules');

export function loadAllRules(): SchemeRule[] {
  if (!fs.existsSync(RULES_DIR)) return [];
  const files = fs
    .readdirSync(RULES_DIR)
    .filter((f) => f.endsWith('.yaml') || f.endsWith('.yml'))
    .sort();

  return files.map((file) => {
    const raw = fs.readFileSync(path.join(RULES_DIR, file), 'utf8');
    return parseYaml(raw) as SchemeRule;
  });
}

export function getRuleById(schemeId: string): SchemeRule | undefined {
  return loadAllRules().find((r) => r.id === schemeId);
}

function checkStale(lastUpdated: string, thresholdDays: number): boolean {
  const ts = new Date(lastUpdated).getTime();
  if (Number.isNaN(ts)) return true;
  return (Date.now() - ts) / (1000 * 60 * 60 * 24) > thresholdDays;
}

export function evaluateEligibility(
  schemeId: string,
  answers: Record<string, string | boolean | undefined>,
  lang: Language
): EligibilityResult | null {
  const rule = getRuleById(schemeId);
  if (!rule) return null;

  const clauseTrace: ClauseTraceItem[] = [];
  const missingFacts: string[] = [];
  let hasHardFail = false;

  for (const q of rule.questions) {
    const raw = answers[q.id];
    const normalized =
      raw === true || raw === 'yes' || raw === 'true'
        ? 'yes'
        : raw === false || raw === 'no' || raw === 'false'
        ? 'no'
        : 'unsure';

    if (q.type === 'boolean') {
      if (q.required_value === null || q.required_value === undefined) {
        clauseTrace.push({
          questionId: q.id,
          clause: q.clause,
          sourceUrl: q.source_url,
          answer: normalized,
          outcome: 'INFO',
          note:
            q.id === 'loan_above_3l' && normalized === 'yes'
              ? 'CON-001 applies: confirm INR 3L vs INR 5L limit terms with bank branch.'
              : 'Recorded as contextual fact.',
        });
        if (q.id === 'loan_above_3l' && normalized === 'yes') {
          missingFacts.push('Confirm bank terms for KCC limit above INR 3 lakh (CON-001).');
        }
        continue;
      }

      if (normalized === 'unsure') {
        missingFacts.push(q.text[lang]);
        clauseTrace.push({
          questionId: q.id,
          clause: q.clause,
          sourceUrl: q.source_url,
          answer: 'unsure',
          outcome: 'MISSING',
          note: q.fail_reason?.[lang] || 'Fact not confirmed — requires officer review.',
        });
      } else {
        const boolVal = normalized === 'yes';
        const passed = boolVal === q.required_value;
        if (!passed) hasHardFail = true;
        clauseTrace.push({
          questionId: q.id,
          clause: q.clause,
          sourceUrl: q.source_url,
          answer: normalized,
          outcome: passed ? 'PASS' : 'FAIL',
          note: passed
            ? 'Satisfies official clause.'
            : q.fail_reason?.[lang] || 'Does not satisfy official clause.',
        });
      }
    } else {
      // tristate: recommended_value is checked, 'unsure' or non-recommended => ASK_OFFICER note
      if (normalized === 'yes') {
        clauseTrace.push({
          questionId: q.id,
          clause: q.clause,
          sourceUrl: q.source_url,
          answer: normalized,
          outcome: 'PASS',
          note: 'Satisfies operational requirement.',
        });
      } else {
        const note = q.missing_note?.[lang] || 'Needs completion or officer confirmation.';
        missingFacts.push(note);
        clauseTrace.push({
          questionId: q.id,
          clause: q.clause,
          sourceUrl: q.source_url,
          answer: normalized,
          outcome: 'MISSING',
          note,
        });
      }
    }
  }

  let verdict: EligibilityResult['verdict'] = 'ELIGIBLE';
  if (hasHardFail) {
    verdict = 'NOT_ELIGIBLE';
  } else if (missingFacts.length > 0 || Boolean(rule.conflict_alert)) {
    verdict = 'ASK_OFFICER';
  }

  return {
    schemeId: rule.id,
    schemeName: rule.name[lang],
    ruleVersion: rule.version,
    sourceTitle: rule.source_title,
    lastUpdated: rule.last_updated,
    isStale: checkStale(rule.last_updated, rule.stale_threshold_days),
    portalUrl: rule.portal_url,
    verdict,
    clauseTrace,
    missingFacts,
    documents: rule.documents.map((d) => d[lang]),
    steps: rule.steps.map((s) => s[lang]),
    conflictAlert: rule.conflict_alert
      ? {
          id: rule.conflict_alert.id,
          summary: rule.conflict_alert.summary[lang],
          sources: rule.conflict_alert.sources,
        }
      : undefined,
  };
}
