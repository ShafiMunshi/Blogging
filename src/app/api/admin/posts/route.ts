import { NextResponse } from 'next/server';
import { createServerSupabaseClient } from '@/lib/supabase/server';
import { requireApiAuth, writeAuditLog } from '@/lib/auth/server';
import { canManagePostStatus, resolvePublicationTimestamps } from '@/lib/auth/permissions';
import { postSchema } from '@/lib/validation/schemas';
import { calculateReadingTime, generateSlug } from '@/lib/utils/bangla';
import { revalidateSiteContent } from '@/lib/cache/revalidate';

export async function GET(request: Request) {
  const auth = await requireApiAuth('author');
  if ('error' in auth) return NextResponse.json({ error: auth.error }, { status: auth.status });

  const supabase = await createServerSupabaseClient();
  if (!supabase) return NextResponse.json({ error: 'Database unavailable' }, { status: 503 });

  const { searchParams } = new URL(request.url);
  const status = searchParams.get('status') || '';
  const q = searchParams.get('q')?.trim() || '';
  const trashed = searchParams.get('trashed') === '1';
  const page = Math.max(1, Number(searchParams.get('page')) || 1);
  const pageSize = Math.min(50, Math.max(1, Number(searchParams.get('pageSize')) || 20));
  const from = (page - 1) * pageSize;
  const to = from + pageSize - 1;

  let query = supabase
    .from('posts')
    .select(
      `*, category:categories!posts_primary_category_id_fkey(id, name, slug, color), author:authors(id, name, slug)`,
      { count: 'exact' }
    )
    .order('created_at', { ascending: false })
    .range(from, to);

  if (trashed) {
    query = query.not('deleted_at', 'is', null);
  } else {
    query = query.is('deleted_at', null);
  }

  if (status && ['draft', 'scheduled', 'published', 'archived'].includes(status)) {
    query = query.eq('status', status);
  }

  if (q) {
    const safe = q.replace(/[%_]/g, '');
    query = query.or(`title.ilike.%${safe}%,slug.ilike.%${safe}%`);
  }

  if (auth.profile.role === 'author') {
    query = query.eq('created_by', auth.profile.id);
  }

  const { data, count, error } = await query;
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  return NextResponse.json({ posts: data ?? [], total: count ?? 0, page, pageSize });
}

export async function POST(request: Request) {
  const auth = await requireApiAuth('author');
  if ('error' in auth) return NextResponse.json({ error: auth.error }, { status: auth.status });

  try {
    const body = await request.json();
    const parsed = postSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || 'Invalid post data', issues: parsed.error.issues },
        { status: 400 }
      );
    }

    const input = parsed.data;
    if (!canManagePostStatus(auth.profile.role, input.status)) {
      return NextResponse.json(
        { error: 'লেখক সরাসরি সংবাদ প্রকাশ করতে পারবেন না। খসড়া হিসেবে সংরক্ষণ করুন।' },
        { status: 403 }
      );
    }

    const timestamps = resolvePublicationTimestamps({
      status: input.status,
      published_at: input.published_at || null,
      scheduled_at: input.scheduled_at || null,
    });
    if (timestamps.error) {
      return NextResponse.json({ error: timestamps.error }, { status: 400 });
    }

    const supabase = await createServerSupabaseClient();
    if (!supabase) return NextResponse.json({ error: 'Database unavailable' }, { status: 503 });

    const slug = input.slug ? generateSlug(input.slug) : generateSlug(input.title);
    const readingTime = calculateReadingTime(input.content || input.excerpt);

    const { data: post, error } = await supabase
      .from('posts')
      .insert({
        title: input.title,
        slug,
        excerpt: input.excerpt,
        content: input.content,
        featured_image_url: input.featured_image_url || null,
        featured_image_caption: input.featured_image_caption || null,
        featured_image_alt: input.featured_image_alt || null,
        additional_images: input.additional_images,
        primary_category_id: input.primary_category_id,
        author_id: input.author_id || null,
        created_by: auth.profile.id,
        updated_by: auth.profile.id,
        status: input.status,
        is_featured: input.is_featured,
        is_breaking: input.is_breaking,
        breaking_priority: input.breaking_priority,
        is_editors_choice: input.is_editors_choice,
        editors_choice_order: input.editors_choice_order,
        homepage_slot: input.homepage_slot,
        video_url: input.video_url || null,
        video_thumbnail_url: input.video_thumbnail_url || null,
        reading_time_minutes: readingTime,
        seo_title: input.seo_title || null,
        seo_description: input.seo_description || null,
        seo_keywords: input.seo_keywords,
        canonical_url: input.canonical_url || null,
        og_image_url: input.og_image_url || null,
        published_at: timestamps.published_at,
        scheduled_at: timestamps.scheduled_at,
      })
      .select('*')
      .single();

    if (error) {
      if (error.code === '23505') {
        return NextResponse.json({ error: 'এই স্লাগ (Slug) ইতোমধ্যে ব্যবহৃত হয়েছে।' }, { status: 409 });
      }
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    // Sync secondary categories
    if (input.category_ids.length > 0) {
      await supabase.from('post_categories').insert(
        input.category_ids.map((cid) => ({ post_id: post.id, category_id: cid }))
      );
    }

    // Upsert and attach tags
    if (input.tag_names.length > 0) {
      const tagRows = input.tag_names.map((name) => ({
        name,
        slug: generateSlug(name, 'tag'),
      }));
      await supabase.from('tags').upsert(tagRows, { onConflict: 'slug' });
      const { data: fetchedTags } = await supabase
        .from('tags')
        .select('id')
        .in('slug', tagRows.map((t) => t.slug));
      if (fetchedTags && fetchedTags.length > 0) {
        await supabase.from('post_tags').insert(
          fetchedTags.map((t) => ({ post_id: post.id, tag_id: t.id }))
        );
      }
    }

    await writeAuditLog({
      actorId: auth.profile.id,
      actorEmail: auth.profile.email,
      action: input.status === 'published' ? 'post.publish' : 'post.create',
      entityType: 'post',
      entityId: post.id,
      metadata: { title: post.title, slug: post.slug, status: post.status },
    });

    revalidateSiteContent([`/news/${post.slug}`]);
    return NextResponse.json({ post }, { status: 201 });
  } catch {
    return NextResponse.json({ error: 'Invalid request body' }, { status: 400 });
  }
}
