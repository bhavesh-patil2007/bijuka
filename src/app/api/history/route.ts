import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: 'Authentication required.' }, { status: 401 });
    }

    const [queriesRes, eligibilityRes] = await Promise.all([
      supabase
        .from('query_logs')
        .select('id, language, question, intent, verdict, answer, stale_warning, confidence, created_at')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false })
        .limit(20),
      supabase
        .from('eligibility_checks')
        .select('id, scheme_id, scheme_name, rule_version, language, verdict, missing_facts, created_at')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false })
        .limit(20),
    ]);

    if (queriesRes.error) {
      return NextResponse.json({ error: queriesRes.error.message }, { status: 500 });
    }
    if (eligibilityRes.error) {
      return NextResponse.json({ error: eligibilityRes.error.message }, { status: 500 });
    }

    return NextResponse.json({
      queries: queriesRes.data || [],
      eligibilityChecks: eligibilityRes.data || [],
    });
  } catch (err) {
    console.error('GET /api/history error:', err);
    return NextResponse.json({ error: 'Failed to load history.' }, { status: 500 });
  }
}
