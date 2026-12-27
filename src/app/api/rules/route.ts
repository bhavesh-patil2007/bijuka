import { NextResponse } from 'next/server';
import { getRuleById, loadAllRules } from '@/lib/rules';

export const dynamic = 'force-dynamic';

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const scheme = searchParams.get('scheme')?.trim();

    if (scheme) {
      const rule = getRuleById(scheme);
      if (!rule) {
        return NextResponse.json(
          { error: `No YAML rule file found for scheme "${scheme}".` },
          { status: 404 }
        );
      }
      return NextResponse.json({ rule });
    }

    const rules = loadAllRules();
    return NextResponse.json({ count: rules.length, rules });
  } catch (err) {
    console.error('GET /api/rules error:', err);
    return NextResponse.json({ error: 'Failed to load scheme rules.' }, { status: 500 });
  }
}
