import { NextResponse } from 'next/server';
import { z } from 'zod';
import { createClient } from '@/lib/supabase/server';

export const dynamic = 'force-dynamic';

const patchSchema = z.object({
  status: z.enum(['open', 'in_review', 'resolved']),
  officerNotes: z.string().trim().max(1000).optional(),
});

export async function GET(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: 'Authentication required.' }, { status: 401 });
    }

    const { data, error } = await supabase
      .from('case_packets')
      .select('*')
      .eq('id', id)
      .single();

    if (error || !data) {
      return NextResponse.json({ error: 'Case Packet not found.' }, { status: 404 });
    }

    return NextResponse.json({ casePacket: data });
  } catch (err) {
    console.error('GET /api/cases/[id] error:', err);
    return NextResponse.json({ error: 'Failed to load Case Packet.' }, { status: 500 });
  }
}

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: 'Authentication required.' }, { status: 401 });
    }

    const body = await req.json();
    const parsed = patchSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: 'Invalid update payload.' }, { status: 400 });
    }

    const { data, error } = await supabase
      .from('case_packets')
      .update({
        status: parsed.data.status,
        officer_notes: parsed.data.officerNotes ?? '',
      })
      .eq('id', id)
      .select()
      .single();

    if (error || !data) {
      return NextResponse.json(
        { error: 'Only CSC/KVK Officer accounts can update case packets.' },
        { status: 403 }
      );
    }

    return NextResponse.json({ casePacket: data });
  } catch (err) {
    console.error('PATCH /api/cases/[id] error:', err);
    return NextResponse.json({ error: 'Failed to update Case Packet.' }, { status: 500 });
  }
}
