import { NextResponse } from 'next/server';
import { z } from 'zod';
import { createServerSupabaseClient } from '@/lib/supabase/server';
import { isSupabaseConfigured } from '@/lib/supabase/config';

const trackSchema = z.object({
  adId: z.string().uuid(),
  event: z.enum(['impression', 'click']),
});

export async function POST(request: Request) {
  if (!isSupabaseConfigured()) return NextResponse.json({ ok: true });

  try {
    const body = await request.json();
    const parsed = trackSchema.safeParse(body);
    if (!parsed.success) return NextResponse.json({ error: 'Invalid payload' }, { status: 400 });

    const supabase = await createServerSupabaseClient();
    if (!supabase) return NextResponse.json({ ok: false }, { status: 503 });

    await supabase.rpc('track_ad_event', {
      p_ad_id: parsed.data.adId,
      p_event: parsed.data.event,
    });

    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ ok: false }, { status: 400 });
  }
}
