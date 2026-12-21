import { NextResponse } from 'next/server';
import { loadAllRules } from '@/lib/rules';

export async function GET() {
  try {
    const rules = loadAllRules();
    return NextResponse.json({ rules });
  } catch (err) {
    console.error('GET /api/rules error:', err);
    return NextResponse.json({ error: 'Failed to load scheme rules.' }, { status: 500 });
  }
}
