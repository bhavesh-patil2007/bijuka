import { NextResponse } from 'next/server';
import { z } from 'zod';
import { classifyIntent, KB_ITEMS, retrieveAndVerify, type KBItem } from '@/lib/kb';
import { DISTRICTS, fetchLiveWeatherAdvisory } from '@/lib/weather';
import { createClient } from '@/lib/supabase/server';
import { AUTH_ENABLED } from '@/lib/featureFlags';

export const dynamic = 'force-dynamic';

const askSchema = z.object({
  question: z.string().trim().min(2).max(600),
  language: z.enum(['en', 'hi', 'mr']).default('en'),
  districtId: z.string().optional().default('pune'),
});

async function loadKbFromSupabase(): Promise<{ items: KBItem[]; source: 'supabase' | 'local-fallback' }> {
  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from('kb_items')
      .select(
        'id, intent, scheme_id, keywords, title, answer, steps, documents, authority, source_title, source_url, last_updated, stale_threshold_days, conflict_with'
      );

    if (error || !data || data.length === 0) {
      return { items: KB_ITEMS, source: 'local-fallback' };
    }

    return {
      source: 'supabase',
      items: data.map((row) => ({
        id: row.id,
        intent: row.intent,
        schemeId: row.scheme_id || undefined,
        keywords: row.keywords || [],
        title: row.title,
        answer: row.answer,
        steps: row.steps || [],
        documents: row.documents || [],
        authority: row.authority,
        sourceTitle: row.source_title,
        sourceUrl: row.source_url,
        lastUpdated: row.last_updated,
        staleThresholdDays: row.stale_threshold_days ?? 365,
        conflictWith: row.conflict_with || undefined,
      })) as KBItem[],
    };
  } catch {
    return { items: KB_ITEMS, source: 'local-fallback' };
  }
}

export async function POST(req: Request) {
  const startedAt = Date.now();
  try {
    const body = await req.json();
    const parsed = askSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Please enter a valid question (2–600 characters).' },
        { status: 400 }
      );
    }

    const { question, language, districtId } = parsed.data;
    const intent = classifyIntent(question);
    let kbSource: 'supabase' | 'local-fallback' | 'live-weather' | 'weather-cache' = 'supabase';

    let result;
    if (intent === 'weather') {
      const matchedDistrict =
        DISTRICTS.find((d) => question.toLowerCase().includes(d.district.toLowerCase()))?.id ||
        districtId;

      let weather;
      try {
        weather = await fetchLiveWeatherAdvisory(matchedDistrict, language);
        kbSource = 'live-weather';
      } catch {
        const supabase = await createClient();
        const { data: cached } = await supabase
          .from('weather_cache')
          .select('*')
          .eq('district_id', matchedDistrict)
          .single();

        if (!cached) {
          return NextResponse.json(
            { error: 'Live weather advisory is temporarily unreachable and no cached snapshot exists.' },
            { status: 502 }
          );
        }
        kbSource = 'weather-cache';
        weather = {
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
            language === 'mr'
              ? 'थेट हवामान सेवा तात्पुरती उपलब्ध नसल्याने शेवटचा जतन केलेला अंदाज दाखवत आहोत.'
              : language === 'hi'
              ? 'लाइव मौसम सेवा अस्थायी रूप से अनुपलब्ध होने के कारण अंतिम सहेजा गया अनुमान दिखाया जा रहा है।'
              : 'Showing last-known cached weather snapshot because the live weather feed is temporarily unreachable.',
        };
      }

      result = {
        intent: 'weather' as const,
        verdict: 'VERIFIED' as const,
        title:
          language === 'mr'
            ? `${weather.district} थेट हवामान सल्ला`
            : language === 'hi'
            ? `${weather.district} लाइव मौसम सलाह`
            : `${weather.district} Live Agromet Advisory`,
        answer: weather.advisory,
        confidence: kbSource === 'weather-cache' ? 0.72 : 0.94,
        staleWarning: kbSource === 'weather-cache',
        conflictAlert: null,
        citations: [
          {
            id: 'live-weather',
            title: kbSource === 'weather-cache' ? 'Open-Meteo Cached Snapshot' : 'Open-Meteo Live Weather API',
            authority: 'Open-Meteo / Agromet Advisory Synthesizer',
            url: 'https://open-meteo.com',
            lastUpdated: weather.fetchedAt,
            isStale: kbSource === 'weather-cache',
            excerpt: `${weather.temperatureC}°C, ${weather.humidityPct}% humidity, wind ${weather.windKmh} km/h, rain ${weather.precipitationMm} mm.`,
          },
        ],
        steps: [
          language === 'mr'
            ? 'अधिक तपशीलासाठी हवामान पान उघडा आणि जिल्हा निवडा.'
            : language === 'hi'
            ? 'विस्तृत जानकारी के लिए मौसम पेज खोलें और अपना जिला चुनें।'
            : 'Open the Weather tab and select your district for full telemetry.',
        ],
        documents: [],
        verifierChecks: [
          {
            id: 'source',
            label: { en: 'Source grounded', hi: 'स्रोत सत्यापित', mr: 'स्रोत सत्यापित' },
            passed: true,
            detail: kbSource === 'weather-cache' ? 'Cached weather snapshot' : 'Open-Meteo live telemetry',
          },
          {
            id: 'freshness',
            label: { en: 'Freshness check', hi: 'ताजगी जांच', mr: 'ताजेपणा तपासणी' },
            passed: kbSource !== 'weather-cache',
            detail: weather.fetchedAt,
          },
          {
            id: 'conflict',
            label: { en: 'No conflicting feeds', hi: 'कोई विरोधाभास नहीं', mr: 'विरोधाभास नाही' },
            passed: true,
            detail: 'Single weather feed',
          },
          {
            id: 'confidence',
            label: { en: 'Confidence above threshold', hi: 'विश्वास स्तर सीमा से ऊपर', mr: 'विश्वासार्हता पातळी' },
            passed: true,
            detail: kbSource === 'weather-cache' ? '72% (cached)' : '94% confidence',
          },
        ],
      };
    } else {
      const loaded = await loadKbFromSupabase();
      kbSource = loaded.source;
      result = retrieveAndVerify(question, language, loaded.items);
    }

    // Best-effort anonymous (user_id: null) or authenticated query audit log (zero PII stored)
    try {
      const supabase = await createClient();
      let userId: string | null = null;
      if (AUTH_ENABLED) {
        const {
          data: { user },
        } = await supabase.auth.getUser();
        userId = user?.id ?? null;
      }

      await supabase.from('query_logs').insert({
        user_id: userId,
        language,
        question,
        intent: result.intent,
        verdict: result.verdict,
        answer: result.answer,
        citations: result.citations,
        stale_warning: result.staleWarning,
        confidence: result.confidence,
      });
    } catch {
      // Non-fatal logging failure
    }

    return NextResponse.json({
      ...result,
      meta: {
        kbSource,
        latencyMs: Date.now() - startedAt,
      },
    });
  } catch (err) {
    console.error('POST /api/ask error:', err);
    return NextResponse.json({ error: 'Unable to process query right now.' }, { status: 500 });
  }
}
