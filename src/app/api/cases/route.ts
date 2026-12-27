import { NextResponse } from 'next/server';
import { z } from 'zod';
import { createClient } from '@/lib/supabase/server';
import { AUTH_ENABLED } from '@/lib/featureFlags';

export const dynamic = 'force-dynamic';

const createCaseSchema = z.object({
  farmerName: z.string().trim().min(1).max(100).default('Guest Farmer'),
  language: z.enum(['en', 'hi', 'mr']).default('en'),
  district: z.string().trim().max(100).default('Pune'),
  schemeId: z.string().trim().max(60).optional().nullable(),
  question: z.string().trim().min(2).max(1000),
  reason: z.string().trim().min(2).max(500),
  answersGiven: z.record(z.string(), z.any()).optional().default({}),
  missingFacts: z.array(z.string()).optional().default([]),
});

const patchCaseSchema = z.object({
  id: z.string().uuid(),
  status: z.enum(['open', 'in_review', 'resolved']),
  officerNotes: z.string().trim().max(1000).optional(),
});

function generateTicketCode() {
  const num = Math.floor(1000 + Math.random() * 9000);
  const stamp = Date.now().toString(36).slice(-4).toUpperCase();
  return `BJK-${stamp}-${num}`;
}

export async function GET() {
  try {
    const supabase = await createClient();

    if (AUTH_ENABLED) {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        return NextResponse.json(
          { error: 'Authentication required to view Case Packets.' },
          { status: 401 }
        );
      }

      const { data, error } = await supabase
        .from('case_packets')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(50);

      if (error) {
        return NextResponse.json({ error: error.message }, { status: 500 });
      }
      return NextResponse.json({ cases: data || [], mode: 'authenticated' });
    }

    // Open demo mode: return only anonymous non-PII demo Case Packets (user_id IS NULL)
    const { data, error } = await supabase
      .from('case_packets')
      .select(
        'id, ticket_code, farmer_name, language, district, scheme_id, question, reason, answers_given, missing_facts, status, officer_notes, created_at, updated_at'
      )
      .is('user_id', null)
      .order('created_at', { ascending: false })
      .limit(50);

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ cases: data || [], mode: 'open_demo' });
  } catch (err) {
    console.error('GET /api/cases error:', err);
    return NextResponse.json({ error: 'Failed to load case packets.' }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = createCaseSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Invalid Case Packet data.', details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const supabase = await createClient();
    let userId: string | null = null;
    if (AUTH_ENABLED) {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      userId = user?.id ?? null;
    }

    const ticketCode = generateTicketCode();
    const payload = {
      ticket_code: ticketCode,
      user_id: userId,
      farmer_name: parsed.data.farmerName,
      language: parsed.data.language,
      district: parsed.data.district,
      scheme_id: parsed.data.schemeId ?? null,
      question: parsed.data.question,
      reason: parsed.data.reason,
      answers_given: parsed.data.answersGiven,
      missing_facts: parsed.data.missingFacts,
      status: 'open',
    };

    const { data, error } = await supabase
      .from('case_packets')
      .insert(payload)
      .select(
        'id, ticket_code, farmer_name, language, district, scheme_id, question, reason, answers_given, missing_facts, status, officer_notes, created_at, updated_at'
      )
      .single();

    if (error) {
      // If user_id is NULL and SELECT policy isn't applied yet, fall back cleanly to insert-only payload
      if (error.code === '42501') {
        const retry = await supabase.from('case_packets').insert(payload);
        if (retry.error) {
          return NextResponse.json({ error: retry.error.message }, { status: 500 });
        }
        return NextResponse.json(
          {
            casePacket: { ...payload, created_at: new Date().toISOString() },
            message: 'Case Packet created and queued for KVK / CSC review.',
          },
          { status: 201 }
        );
      }
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json(
      {
        casePacket: data,
        message: 'Case Packet created and queued for KVK / CSC review.',
      },
      { status: 201 }
    );
  } catch (err) {
    console.error('POST /api/cases error:', err);
    return NextResponse.json({ error: 'Failed to create Case Packet.' }, { status: 500 });
  }
}

export async function PATCH(req: Request) {
  try {
    if (!AUTH_ENABLED) {
      return NextResponse.json(
        { error: 'Status updates require officer authentication (AUTH_ENABLED=true).' },
        { status: 403 }
      );
    }

    const body = await req.json();
    const parsed = patchCaseSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: 'Invalid update payload.' }, { status: 400 });
    }

    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: 'Authentication required.' }, { status: 401 });
    }

    const { data, error } = await supabase
      .from('case_packets')
      .update({
        status: parsed.data.status,
        officer_notes: parsed.data.officerNotes ?? '',
        updated_at: new Date().toISOString(),
      })
      .eq('id', parsed.data.id)
      .select()
      .single();

    if (error) {
      return NextResponse.json(
        { error: 'Only CSC/KVK Officer accounts can update case packet status.' },
        { status: 403 }
      );
    }

    return NextResponse.json({ casePacket: data });
  } catch (err) {
    console.error('PATCH /api/cases error:', err);
    return NextResponse.json({ error: 'Failed to update Case Packet.' }, { status: 500 });
  }
}
