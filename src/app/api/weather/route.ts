import { NextResponse } from 'next/server';
import { DISTRICTS, fetchLiveWeatherAdvisory } from '@/lib/weather';
import type { Language } from '@/lib/i18n';
import { createClient } from '@/lib/supabase/server';

export const dynamic = 'force-dynamic';

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const districtId = searchParams.get('district') || 'pune';
  const langParam = searchParams.get('lang') || searchParams.get('language') || 'en';
  const lang: Language = langParam === 'hi' || langParam === 'mr' ? langParam : 'en';

  try {
    const advisory = await fetchLiveWeatherAdvisory(districtId, lang);

    // Best-effort cache write for graceful degradation
    try {
      const supabase = await createClient();
      await supabase.from('weather_cache').upsert({
        district_id: districtId,
        district: advisory.district,
        state: advisory.state,
        temperature_c: advisory.temperatureC,
        humidity_pct: advisory.humidityPct,
        wind_kmh: advisory.windKmh,
        precipitation_mm: advisory.precipitationMm,
        weather_code: advisory.weatherCode,
        fetched_at: advisory.fetchedAt,
        source: advisory.source,
      });
    } catch {
      // Non-fatal cache failure
    }

    return NextResponse.json({ advisory, districts: DISTRICTS, cached: false });
  } catch (err) {
    console.error('GET /api/weather live fetch failed, checking cache:', err);

    try {
      const supabase = await createClient();
      const { data: cached } = await supabase
        .from('weather_cache')
        .select('*')
        .eq('district_id', districtId)
        .single();

      if (cached) {
        return NextResponse.json({
          advisory: {
            district: cached.district,
            state: cached.state,
            temperatureC: Number(cached.temperature_c),
            humidityPct: cached.humidity_pct,
            windKmh: Number(cached.wind_kmh),
            precipitationMm: Number(cached.precipitation_mm),
            weatherCode: cached.weather_code,
            fetchedAt: `${cached.fetched_at} (cached)`,
            source: `${cached.source} [last-known cache fallback]`,
            advisory:
              'Showing last-known cached weather snapshot because the live weather feed is temporarily unreachable.',
          },
          districts: DISTRICTS,
          cached: true,
        });
      }
    } catch {
      // Ignore fallback error
    }

    return NextResponse.json(
      { error: 'Unable to fetch live weather advisory right now.' },
      { status: 502 }
    );
  }
}
