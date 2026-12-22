import { NextResponse } from 'next/server';
import { createServerSupabaseClient } from '@/lib/supabase/server';
import { requireApiAuth, writeAuditLog } from '@/lib/auth/server';
import { videoSchema } from '@/lib/validation/schemas';
import { generateSlug } from '@/lib/utils/bangla';
import { revalidateSiteContent } from '@/lib/cache/revalidate';

export async function GET() {
  const auth = await requireApiAuth('author');
  if ('error' in auth) return NextResponse.json({ error: auth.error }, { status: auth.status });

  const supabase = await createServerSupabaseClient();
  if (!supabase) return NextResponse.json({ error: 'Database unavailable' }, { status: 503 });

  const { data, error } = await supabase
    .from('videos')
    .select(`*, category:categories(id, name, slug), author:authors(id, name)`)
    .is('deleted_at', null)
    .order('created_at', { ascending: false });

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ videos: data ?? [] });
}

export async function POST(request: Request) {
  const auth = await requireApiAuth('editor');
  if ('error' in auth) return NextResponse.json({ error: auth.error }, { status: auth.status });

  try {
    const body = await request.json();
    const parsed = videoSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.issues[0]?.message || 'Invalid data' }, { status: 400 });
    }

    const supabase = await createServerSupabaseClient();
    if (!supabase) return NextResponse.json({ error: 'Database unavailable' }, { status: 503 });

    const slug = parsed.data.slug ? generateSlug(parsed.data.slug) : generateSlug(parsed.data.title, 'video');
    const publishedAt =
      parsed.data.published_at ||
      (parsed.data.status === 'published' ? new Date().toISOString() : null);

    const { data, error } = await supabase
      .from('videos')
      .insert({ ...parsed.data, slug, published_at: publishedAt })
      .select('*')
      .single();

    if (error) return NextResponse.json({ error: error.message }, { status: 500 });

    await writeAuditLog({
      actorId: auth.profile.id,
      actorEmail: auth.profile.email,
      action: 'video.create',
      entityType: 'video',
      entityId: data.id,
      metadata: { title: data.title },
    });

    revalidateSiteContent(['/videos', `/videos/${data.slug}`]);
    return NextResponse.json({ video: data }, { status: 201 });
  } catch {
    return NextResponse.json({ error: 'Invalid request body' }, { status: 400 });
  }
}
