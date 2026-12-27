import { NextResponse } from 'next/server';
import { loadAllRules } from '@/lib/rules';
import { createClient } from '@/lib/supabase/server';
import { AUTH_ENABLED } from '@/lib/featureFlags';

export const dynamic = 'force-dynamic';

export async function GET() {
  const startedAt = Date.now();
  const rules = loadAllRules();

  let dbOk = false;
  let kbCount = 0;
  let casePacketsCount = 0;
  let weatherCacheCount = 0;
  let dbError: string | null = null;

  try {
    const supabase = await createClient();
    const [kbRes, caseRes, weatherRes] = await Promise.all([
      supabase.from('kb_items').select('id', { count: 'exact', head: true }),
      supabase.from('case_packets').select('id', { count: 'exact', head: true }),
      supabase.from('weather_cache').select('district_id', { count: 'exact', head: true }),
    ]);

    if (kbRes.error) {
      dbError = kbRes.error.message;
    } else {
      dbOk = true;
      kbCount = kbRes.count ?? 0;
      casePacketsCount = caseRes.count ?? 0;
      weatherCacheCount = weatherRes.count ?? 0;
    }
  } catch (err) {
    dbError = err instanceof Error ? err.message : 'Database connection error';
  }

  const status = dbOk && rules.length >= 3 ? 'ok' : 'degraded';

  return NextResponse.json(
    {
      status,
      service: 'bijuka-backend',
      authEnabled: AUTH_ENABLED,
      timestamp: new Date().toISOString(),
      latencyMs: Date.now() - startedAt,
      checks: {
        supabase: { ok: dbOk, error: dbError },
        knowledgeBase: { itemsInDb: kbCount },
        casePackets: { visibleRows: casePacketsCount },
        weatherCache: { districtsCached: weatherCacheCount },
        yamlRules: { loaded: rules.length, ids: rules.map((r) => r.id) },
      },
    },
    { status: status === 'ok' ? 200 : 503 }
  );
}
