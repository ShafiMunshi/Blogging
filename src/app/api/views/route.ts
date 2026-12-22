import { NextResponse } from 'next/server';
import { z } from 'zod';
import { createServerSupabaseClient } from '@/lib/supabase/server';
import { isSupabaseConfigured } from '@/lib/supabase/config';

const viewSchema = z.object({
  postId: z.string().uuid(),
});

export async function POST(request: Request) {
  if (!isSupabaseConfigured()) {
    return NextResponse.json({ ok: true });
  }

  try {
    const body = await request.json();
    const parsed = viewSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: 'Invalid postId' }, { status: 400 });
    }

    const supabase = await createServerSupabaseClient();
    if (!supabase) return NextResponse.json({ ok: false }, { status: 503 });

    await supabase.rpc('record_post_view', {
      p_post_id: parsed.data.postId,
      p_viewer_hash: null,
    });

    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ ok: false }, { status: 400 });
  }
}
