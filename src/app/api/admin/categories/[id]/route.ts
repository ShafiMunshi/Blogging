import { NextResponse } from 'next/server';
import { createServerSupabaseClient } from '@/lib/supabase/server';
import { requireApiAuth, writeAuditLog } from '@/lib/auth/server';
import { categorySchema } from '@/lib/validation/schemas';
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
    const parsed = categorySchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.issues[0]?.message || 'Invalid data' }, { status: 400 });
    }

    const supabase = await createServerSupabaseClient();
    if (!supabase) return NextResponse.json({ error: 'Database unavailable' }, { status: 503 });

    const slug = parsed.data.slug ? generateSlug(parsed.data.slug) : generateSlug(parsed.data.name, 'category');
    const { data, error } = await supabase
      .from('categories')
      .update({ ...parsed.data, slug })
      .eq('id', id)
      .select('*')
      .single();

    if (error) return NextResponse.json({ error: error.message }, { status: 500 });

    await writeAuditLog({
      actorId: auth.profile.id,
      actorEmail: auth.profile.email,
      action: 'category.update',
      entityType: 'category',
      entityId: id,
      metadata: { name: data.name, slug: data.slug },
    });

    revalidateSiteContent([`/category/${data.slug}`]);
    return NextResponse.json({ category: data });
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
  const reassignTo = searchParams.get('reassignTo');

  const supabase = await createServerSupabaseClient();
  if (!supabase) return NextResponse.json({ error: 'Database unavailable' }, { status: 503 });

  const { count } = await supabase
    .from('posts')
    .select('id', { count: 'exact', head: true })
    .eq('primary_category_id', id);

  if ((count ?? 0) > 0) {
    if (!reassignTo || reassignTo === id) {
      return NextResponse.json(
        {
          error: `এই বিভাগে ${count}টি সংবাদ রয়েছে। মুছে ফেলার আগে অন্য বিভাগে স্থানান্তর করুন।`,
          inUseCount: count,
        },
        { status: 409 }
      );
    }

    const { error: reassignError } = await supabase
      .from('posts')
      .update({ primary_category_id: reassignTo })
      .eq('primary_category_id', id);

    if (reassignError) {
      return NextResponse.json({ error: reassignError.message }, { status: 500 });
    }
  }

  const { error } = await supabase.from('categories').delete().eq('id', id);
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  await writeAuditLog({
    actorId: auth.profile.id,
    actorEmail: auth.profile.email,
    action: 'category.delete',
    entityType: 'category',
    entityId: id,
    metadata: { reassignTo },
  });

  revalidateSiteContent();
  return NextResponse.json({ success: true });
}
