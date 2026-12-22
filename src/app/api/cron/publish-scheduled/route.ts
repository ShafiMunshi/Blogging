import { NextResponse } from 'next/server';
import { createServiceRoleClient } from '@/lib/supabase/server';
import { revalidateSiteContent } from '@/lib/cache/revalidate';

export async function POST(request: Request) {
  const cronSecret = process.env.CRON_SECRET;
  const authHeader = request.headers.get('authorization');

  if (!cronSecret || authHeader !== `Bearer ${cronSecret}`) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const supabase = createServiceRoleClient();
  if (!supabase) {
    return NextResponse.json({ error: 'Service role client not configured.' }, { status: 503 });
  }

  const { data, error } = await supabase.rpc('publish_due_scheduled_posts');
  if (error) {
    console.error('[Cron] Failed to publish scheduled posts:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  const published = (data ?? []) as Array<{ post_id: string; slug: string; title: string }>;

  if (published.length > 0) {
    await supabase.from('audit_logs').insert(
      published.map((item) => ({
        actor_id: null,
        actor_email: 'system@scheduler',
        action: 'post.scheduled_publish',
        entity_type: 'post',
        entity_id: item.post_id,
        metadata: { slug: item.slug, title: item.title },
      }))
    );

    revalidateSiteContent(published.map((p) => `/news/${p.slug}`));
  }

  return NextResponse.json({
    ok: true,
    publishedCount: published.length,
    published,
  });
}
