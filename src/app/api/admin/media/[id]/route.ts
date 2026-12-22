import { NextResponse } from 'next/server';
import { createServerSupabaseClient } from '@/lib/supabase/server';
import { requireApiAuth, writeAuditLog } from '@/lib/auth/server';
import { canDeleteMedia } from '@/lib/auth/permissions';

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireApiAuth('author');
  if ('error' in auth) return NextResponse.json({ error: auth.error }, { status: auth.status });

  const { id } = await context.params;
  const supabase = await createServerSupabaseClient();
  if (!supabase) return NextResponse.json({ error: 'Database unavailable' }, { status: 503 });

  const body = await request.json();
  const { data, error } = await supabase
    .from('media')
    .update({
      alt_text: typeof body.alt_text === 'string' ? body.alt_text.trim() : '',
      caption: typeof body.caption === 'string' ? body.caption.trim() : '',
    })
    .eq('id', id)
    .select('*')
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ media: data });
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireApiAuth('author');
  if ('error' in auth) return NextResponse.json({ error: auth.error }, { status: auth.status });

  const { id } = await context.params;
  const supabase = await createServerSupabaseClient();
  if (!supabase) return NextResponse.json({ error: 'Database unavailable' }, { status: 503 });

  const { data: item } = await supabase.from('media').select('*').eq('id', id).single();
  if (!item) return NextResponse.json({ error: 'Media not found' }, { status: 404 });

  if (!canDeleteMedia(auth.profile.role, auth.profile.id, item.uploaded_by)) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  // Prevent deleting if still referenced as featured image in active posts
  const { count } = await supabase
    .from('posts')
    .select('id', { count: 'exact', head: true })
    .eq('featured_image_url', item.public_url)
    .is('deleted_at', null);

  if ((count ?? 0) > 0) {
    return NextResponse.json(
      { error: `এই মিডিয়া ফাইলটি ${count}টি সংবাদে ব্যবহৃত হচ্ছে। আগে সেগুলো থেকে সরিয়ে নিন।` },
      { status: 409 }
    );
  }

  await supabase.storage.from(item.bucket).remove([item.storage_path]);
  const { error } = await supabase.from('media').delete().eq('id', id);
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  await writeAuditLog({
    actorId: auth.profile.id,
    actorEmail: auth.profile.email,
    action: 'media.delete',
    entityType: 'media',
    entityId: id,
    metadata: { file_name: item.file_name },
  });

  return NextResponse.json({ success: true });
}
