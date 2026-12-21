import { NextResponse } from 'next/server';
import { DISTRICTS, fetchLiveWeatherAdvisory } from '@/lib/weather';
import type { Language } from '@/lib/i18n';

export const dynamic = 'force-dynamic';

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const districtId = searchParams.get('district') || 'pune';
    const langParam = searchParams.get('lang') || 'en';
    const lang: Language = langParam === 'hi' || langParam === 'mr' ? langParam : 'en';

    const advisory = await fetchLiveWeatherAdvisory(districtId, lang);
    return NextResponse.json({ advisory, districts: DISTRICTS });
  } catch (err) {
    console.error('GET /api/weather error:', err);
    return NextResponse.json(
      { error: 'Unable to fetch live weather advisory right now.' },
      { status: 502 }
    );
  }
}
