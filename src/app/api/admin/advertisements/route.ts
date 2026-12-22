import { NextResponse } from 'next/server';
import { createServerSupabaseClient } from '@/lib/supabase/server';
import { requireApiAuth, writeAuditLog } from '@/lib/auth/server';
import { advertisementSchema } from '@/lib/validation/schemas';
import { sanitizeHtml } from '@/lib/utils/bangla';
import { revalidateSiteContent } from '@/lib/cache/revalidate';

export async function GET() {
  const auth = await requireApiAuth('admin');
  if ('error' in auth) return NextResponse.json({ error: auth.error }, { status: auth.status });

  const supabase = await createServerSupabaseClient();
  if (!supabase) return NextResponse.json({ error: 'Database unavailable' }, { status: 503 });

  const { data, error } = await supabase
    .from('advertisements')
    .select('*')
    .order('position', { ascending: true })
    .order('display_order', { ascending: true });

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ advertisements: data ?? [] });
}

export async function POST(request: Request) {
  const auth = await requireApiAuth('admin');
  if ('error' in auth) return NextResponse.json({ error: auth.error }, { status: auth.status });

  try {
    const body = await request.json();
    const parsed = advertisementSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.issues[0]?.message || 'Invalid data' }, { status: 400 });
    }

    const supabase = await createServerSupabaseClient();
    if (!supabase) return NextResponse.json({ error: 'Database unavailable' }, { status: 503 });

    const { data, error } = await supabase
      .from('advertisements')
      .insert({
        ...parsed.data,
        html_content: parsed.data.html_content ? sanitizeHtml(parsed.data.html_content) : null,
        starts_at: parsed.data.starts_at || null,
        ends_at: parsed.data.ends_at || null,
      })
      .select('*')
      .single();

    if (error) return NextResponse.json({ error: error.message }, { status: 500 });

    await writeAuditLog({
      actorId: auth.profile.id,
      actorEmail: auth.profile.email,
      action: 'ad.create',
      entityType: 'advertisement',
      entityId: data.id,
      metadata: { name: data.name, position: data.position },
    });

    revalidateSiteContent();
    return NextResponse.json({ advertisement: data }, { status: 201 });
  } catch {
    return NextResponse.json({ error: 'Invalid request body' }, { status: 400 });
  }
}
