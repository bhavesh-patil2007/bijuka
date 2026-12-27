import { NextResponse } from 'next/server';
import { z } from 'zod';
import { evaluateEligibility } from '@/lib/rules';
import { createClient } from '@/lib/supabase/server';
import { AUTH_ENABLED } from '@/lib/featureFlags';

export const dynamic = 'force-dynamic';

const schema = z.object({
  schemeId: z.string().min(1),
  answers: z.record(z.string(), z.union([z.string(), z.boolean()])),
  language: z.enum(['en', 'hi', 'mr']).default('en'),
});

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = schema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Invalid eligibility request.', details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const { schemeId, answers, language } = parsed.data;
    const result = evaluateEligibility(schemeId, answers, language);
    if (!result) {
      return NextResponse.json(
        {
          error: 'No YAML rule file found for this scheme. Bijuka abstains rather than guessing.',
          verdict: 'ASK_OFFICER',
        },
        { status: 404 }
      );
    }

    // Best-effort non-PII eligibility evaluation log (anonymous when AUTH_ENABLED is false)
    try {
      const supabase = await createClient();
      let userId: string | null = null;
      if (AUTH_ENABLED) {
        const {
          data: { user },
        } = await supabase.auth.getUser();
        userId = user?.id ?? null;
      }

      await supabase.from('eligibility_checks').insert({
        user_id: userId,
        scheme_id: result.schemeId,
        scheme_name: result.schemeName,
        rule_version: result.ruleVersion,
        language,
        answers,
        verdict: result.verdict,
        clause_trace: result.clauseTrace,
        missing_facts: result.missingFacts,
      });
    } catch {
      // Non-fatal logging failure
    }

    return NextResponse.json(result);
  } catch (err) {
    console.error('POST /api/eligibility error:', err);
    return NextResponse.json({ error: 'Failed to evaluate eligibility.' }, { status: 500 });
  }
}
