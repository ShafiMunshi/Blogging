import { NextResponse } from 'next/server';
import { createServerSupabaseClient } from '@/lib/supabase/server';
import { requireApiAuth, writeAuditLog } from '@/lib/auth/server';
import {
  canDeletePost,
  canEditPost,
  canManagePostStatus,
  resolvePublicationTimestamps,
} from '@/lib/auth/permissions';
import { postSchema } from '@/lib/validation/schemas';
import { calculateReadingTime, generateSlug } from '@/lib/utils/bangla';
import { revalidateSiteContent } from '@/lib/cache/revalidate';

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireApiAuth('author');
  if ('error' in auth) return NextResponse.json({ error: auth.error }, { status: auth.status });

  const { id } = await context.params;
  const supabase = await createServerSupabaseClient();
  if (!supabase) return NextResponse.json({ error: 'Database unavailable' }, { status: 503 });

  const { data: post, error } = await supabase
    .from('posts')
    .select(`*, post_tags(tag:tags(*)), post_categories(category_id)`)
    .eq('id', id)
    .single();

  if (error || !post) return NextResponse.json({ error: 'Post not found' }, { status: 404 });

  if (auth.profile.role === 'author' && post.created_by !== auth.profile.id) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  return NextResponse.json({ post });
}

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireApiAuth('author');
  if ('error' in auth) return NextResponse.json({ error: auth.error }, { status: auth.status });

  const { id } = await context.params;
  const supabase = await createServerSupabaseClient();
  if (!supabase) return NextResponse.json({ error: 'Database unavailable' }, { status: 503 });

  const { data: existing } = await supabase.from('posts').select('*').eq('id', id).single();
  if (!existing) return NextResponse.json({ error: 'Post not found' }, { status: 404 });

  try {
    const body = await request.json();

    // Restore soft-deleted post
    if (body.action === 'restore') {
      if (!canDeletePost(auth.profile.role)) {
        return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
      }
      const { data: restored, error } = await supabase
        .from('posts')
        .update({ deleted_at: null, updated_by: auth.profile.id })
        .eq('id', id)
        .select('*')
        .single();
      if (error) return NextResponse.json({ error: error.message }, { status: 500 });
      await writeAuditLog({
        actorId: auth.profile.id,
        actorEmail: auth.profile.email,
        action: 'post.restore',
        entityType: 'post',
        entityId: id,
        metadata: { title: existing.title },
      });
      revalidateSiteContent([`/news/${existing.slug}`]);
      return NextResponse.json({ post: restored });
    }

    if (!canEditPost(auth.profile.role, auth.profile.id, existing.created_by, existing.status)) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    const parsed = postSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || 'Validation failed' },
        { status: 400 }
      );
    }

    const input = parsed.data;
    if (!canManagePostStatus(auth.profile.role, input.status)) {
      return NextResponse.json(
        { error: 'আপনার এই স্ট্যাটাস পরিবর্তনের অনুমতি নেই।' },
        { status: 403 }
      );
    }

    const timestamps = resolvePublicationTimestamps({
      status: input.status,
      published_at: input.published_at || null,
      scheduled_at: input.scheduled_at || null,
      existing_published_at: existing.published_at,
    });
    if (timestamps.error) {
      return NextResponse.json({ error: timestamps.error }, { status: 400 });
    }

    const slug = input.slug ? generateSlug(input.slug) : existing.slug;
    const readingTime = calculateReadingTime(input.content || input.excerpt);

    // Note: created_at is NEVER modified; updated_at is managed by trigger; published_at is independent
    const { data: updated, error } = await supabase
      .from('posts')
      .update({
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
      .eq('id', id)
      .select('*')
      .single();

    if (error) {
      if (error.code === '23505') {
        return NextResponse.json({ error: 'এই স্লাগ (Slug) ইতোমধ্যে ব্যবহৃত হয়েছে।' }, { status: 409 });
      }
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    // Re-sync tags
    await supabase.from('post_tags').delete().eq('post_id', id);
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
        await supabase
          .from('post_tags')
          .insert(fetchedTags.map((t) => ({ post_id: id, tag_id: t.id })));
      }
    }

    await writeAuditLog({
      actorId: auth.profile.id,
      actorEmail: auth.profile.email,
      action: 'post.update',
      entityType: 'post',
      entityId: id,
      metadata: {
        title: updated.title,
        status: updated.status,
        published_at: updated.published_at,
      },
    });

    revalidateSiteContent([`/news/${existing.slug}`, `/news/${updated.slug}`]);
    return NextResponse.json({ post: updated });
  } catch {
    return NextResponse.json({ error: 'Invalid request body' }, { status: 400 });
  }
}

export async function DELETE(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireApiAuth('editor');
  if ('error' in auth) return NextResponse.json({ error: auth.error }, { status: auth.status });

  const { id } = await context.params;
  const { searchParams } = new URL(request.url);
  const permanent = searchParams.get('permanent') === '1';

  const supabase = await createServerSupabaseClient();
  if (!supabase) return NextResponse.json({ error: 'Database unavailable' }, { status: 503 });

  const { data: existing } = await supabase.from('posts').select('slug, title').eq('id', id).single();
  if (!existing) return NextResponse.json({ error: 'Post not found' }, { status: 404 });

  if (permanent) {
    const { error } = await supabase.from('posts').delete().eq('id', id);
    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  } else {
    const { error } = await supabase
      .from('posts')
      .update({ deleted_at: new Date().toISOString(), updated_by: auth.profile.id })
      .eq('id', id);
    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  }

  await writeAuditLog({
    actorId: auth.profile.id,
    actorEmail: auth.profile.email,
    action: permanent ? 'post.permanent_delete' : 'post.soft_delete',
    entityType: 'post',
    entityId: id,
    metadata: { title: existing.title },
  });

  revalidateSiteContent([`/news/${existing.slug}`]);
  return NextResponse.json({ success: true });
}
