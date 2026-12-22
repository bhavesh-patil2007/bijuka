import { NextResponse } from 'next/server';
import { loadAllRules } from '@/lib/rules';
import { createClient } from '@/lib/supabase/server';

export const dynamic = 'force-dynamic';

export async function GET() {
  const startedAt = Date.now();
  const rules = loadAllRules();

  let dbOk = false;
  let kbCount = 0;
  let dbError: string | null = null;

  try {
    const supabase = await createClient();
    const { count, error } = await supabase
      .from('kb_items')
      .select('id', { count: 'exact', head: true });
    if (error) {
      dbError = error.message;
    } else {
      dbOk = true;
      kbCount = count ?? 0;
    }
  } catch (err) {
    dbError = err instanceof Error ? err.message : 'Database connection error';
  }

  const status = dbOk && rules.length >= 3 ? 'ok' : 'degraded';

  return NextResponse.json(
    {
      status,
      service: 'bijuka-backend',
      timestamp: new Date().toISOString(),
      latencyMs: Date.now() - startedAt,
      checks: {
        supabase: { ok: dbOk, error: dbError },
        knowledgeBase: { itemsInDb: kbCount },
        yamlRules: { loaded: rules.length, ids: rules.map((r) => r.id) },
      },
    },
    { status: status === 'ok' ? 200 : 503 }
  );
}
