import { NextResponse } from 'next/server';
import { runGoldenEvaluation } from '@/lib/eval';

export async function GET() {
  try {
    const summary = runGoldenEvaluation();
    return NextResponse.json(summary);
  } catch (err) {
    console.error('GET /api/eval error:', err);
    return NextResponse.json({ error: 'Failed to run golden evaluation.' }, { status: 500 });
  }
}
