import { NextResponse } from 'next/server';
import { createServerSupabaseClient } from '@/lib/supabase/server';
import { requireApiAuth, writeAuditLog } from '@/lib/auth/server';
import { videoSchema } from '@/lib/validation/schemas';
import { generateSlug } from '@/lib/utils/bangla';
import { revalidateSiteContent } from '@/lib/cache/revalidate';

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireApiAuth('editor');
  if ('error' in auth) return NextResponse.json({ error: auth.error }, { status: auth.status });

  const { id } = await context.params;
  try {
    const body = await request.json();
    const parsed = videoSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.issues[0]?.message || 'Invalid data' }, { status: 400 });
    }

    const supabase = await createServerSupabaseClient();
    if (!supabase) return NextResponse.json({ error: 'Database unavailable' }, { status: 503 });

    const slug = parsed.data.slug ? generateSlug(parsed.data.slug) : generateSlug(parsed.data.title, 'video');
    const { data, error } = await supabase
      .from('videos')
      .update({
        ...parsed.data,
        slug,
        published_at:
          parsed.data.published_at ||
          (parsed.data.status === 'published' ? new Date().toISOString() : null),
      })
      .eq('id', id)
      .select('*')
      .single();

    if (error) return NextResponse.json({ error: error.message }, { status: 500 });

    await writeAuditLog({
      actorId: auth.profile.id,
      actorEmail: auth.profile.email,
      action: 'video.update',
      entityType: 'video',
      entityId: id,
      metadata: { title: data.title },
    });

    revalidateSiteContent(['/videos', `/videos/${data.slug}`]);
    return NextResponse.json({ video: data });
  } catch {
    return NextResponse.json({ error: 'Invalid request body' }, { status: 400 });
  }
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireApiAuth('editor');
  if ('error' in auth) return NextResponse.json({ error: auth.error }, { status: auth.status });

  const { id } = await context.params;
  const supabase = await createServerSupabaseClient();
  if (!supabase) return NextResponse.json({ error: 'Database unavailable' }, { status: 503 });

  const { error } = await supabase
    .from('videos')
    .update({ deleted_at: new Date().toISOString() })
    .eq('id', id);

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  await writeAuditLog({
    actorId: auth.profile.id,
    actorEmail: auth.profile.email,
    action: 'video.delete',
    entityType: 'video',
    entityId: id,
  });

  revalidateSiteContent(['/videos']);
  return NextResponse.json({ success: true });
}
