import { NextResponse } from 'next/server';
import { z } from 'zod';
import { createClient } from '@/lib/supabase/server';
import { AUTH_ENABLED } from '@/lib/featureFlags';

export const dynamic = 'force-dynamic';

const localizedSchema = z.object({
  en: z.string().min(1),
  hi: z.string().min(1),
  mr: z.string().min(1),
});

const createKbSchema = z.object({
  id: z.string().trim().min(3).max(80),
  intent: z.enum(['scheme', 'crop', 'weather', 'insurance']),
  scheme_id: z.string().trim().max(60).nullable().optional(),
  keywords: z.array(z.string()).default([]),
  title: localizedSchema,
  answer: localizedSchema,
  steps: z.array(localizedSchema).optional().default([]),
  documents: z.array(localizedSchema).optional().default([]),
  authority: z.string().min(2),
  source_title: z.string().min(2),
  source_url: z.string().url(),
  last_updated: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  stale_threshold_days: z.number().int().min(1).max(3650).default(365),
});

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const intent = searchParams.get('intent');
    const schemeId = searchParams.get('scheme');
    const q = searchParams.get('q')?.trim().toLowerCase();

    const supabase = await createClient();
    let query = supabase
      .from('kb_items')
      .select(
        'id, intent, scheme_id, keywords, title, answer, steps, documents, authority, source_title, source_url, last_updated, stale_threshold_days, conflict_with, updated_at'
      )
      .order('last_updated', { ascending: false });

    if (intent && ['scheme', 'crop', 'weather', 'insurance'].includes(intent)) {
      query = query.eq('intent', intent);
    }
    if (schemeId) {
      query = query.eq('scheme_id', schemeId);
    }

    const { data, error } = await query;
    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    let items = data || [];
    if (q) {
      items = items.filter((item) => {
        const text = [
          item.id,
          item.source_title,
          item.authority,
          item.title?.en,
          item.title?.hi,
          item.title?.mr,
          item.answer?.en,
          ...(item.keywords || []),
        ]
          .join(' ')
          .toLowerCase();
        return text.includes(q);
      });
    }

    return NextResponse.json({ count: items.length, items });
  } catch (err) {
    console.error('GET /api/kb error:', err);
    return NextResponse.json({ error: 'Failed to load knowledge base.' }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    if (!AUTH_ENABLED) {
      return NextResponse.json(
        { error: 'KB curation writes require officer authentication (AUTH_ENABLED=true).' },
        { status: 403 }
      );
    }

    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) {
      return NextResponse.json({ error: 'Authentication required.' }, { status: 401 });
    }

    const body = await req.json();
    const parsed = createKbSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Invalid KB item payload.', details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const { data, error } = await supabase
      .from('kb_items')
      .insert(parsed.data)
      .select()
      .single();

    if (error) {
      return NextResponse.json(
        { error: 'Only CSC/KVK Officer accounts can curate KB items.' },
        { status: 403 }
      );
    }

    return NextResponse.json({ item: data }, { status: 201 });
  } catch (err) {
    console.error('POST /api/kb error:', err);
    return NextResponse.json({ error: 'Failed to create KB item.' }, { status: 500 });
  }
}
