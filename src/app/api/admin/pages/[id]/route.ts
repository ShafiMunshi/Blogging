import { NextResponse } from 'next/server';
import { createServerSupabaseClient } from '@/lib/supabase/server';
import { requireApiAuth, writeAuditLog } from '@/lib/auth/server';
import { pageSchema } from '@/lib/validation/schemas';
import { generateSlug } from '@/lib/utils/bangla';
import { revalidateSiteContent } from '@/lib/cache/revalidate';

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireApiAuth('admin');
  if ('error' in auth) return NextResponse.json({ error: auth.error }, { status: auth.status });

  const { id } = await context.params;
  try {
    const body = await request.json();
    const parsed = pageSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.issues[0]?.message || 'Invalid data' }, { status: 400 });
    }

    const supabase = await createServerSupabaseClient();
    if (!supabase) return NextResponse.json({ error: 'Database unavailable' }, { status: 503 });

    const slug = parsed.data.slug ? generateSlug(parsed.data.slug) : generateSlug(parsed.data.title, 'page');
    const { data, error } = await supabase
      .from('pages')
      .update({ ...parsed.data, slug })
      .eq('id', id)
      .select('*')
      .single();

    if (error) return NextResponse.json({ error: error.message }, { status: 500 });

    await writeAuditLog({
      actorId: auth.profile.id,
      actorEmail: auth.profile.email,
      action: 'page.update',
      entityType: 'page',
      entityId: id,
      metadata: { title: data.title },
    });

    revalidateSiteContent([`/page/${data.slug}`]);
    return NextResponse.json({ page: data });
  } catch {
    return NextResponse.json({ error: 'Invalid request body' }, { status: 400 });
  }
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireApiAuth('admin');
  if ('error' in auth) return NextResponse.json({ error: auth.error }, { status: auth.status });

  const { id } = await context.params;
  const supabase = await createServerSupabaseClient();
  if (!supabase) return NextResponse.json({ error: 'Database unavailable' }, { status: 503 });

  const { error } = await supabase.from('pages').delete().eq('id', id);
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  await writeAuditLog({
    actorId: auth.profile.id,
    actorEmail: auth.profile.email,
    action: 'page.delete',
    entityType: 'page',
    entityId: id,
  });

  revalidateSiteContent();
  return NextResponse.json({ success: true });
}
